# consus-automation-mcp

Servidor [MCP](https://modelcontextprotocol.io) que expone las automatizaciones de consus-automation como tools.
Cualquier cliente MCP (consus-ai, Claude Desktop, Claude Code, el Inspector) puede consumirlas.

## Seguridad: leelo antes de exponerlo

**Este MCP corre solo en la LAN y no se expone a internet.** Ese es su modelo de seguridad, no un detalle de deploy.

- **No tiene autenticacion propia.** Cualquiera que llegue al puerto 9638 puede usar todas las tools registradas.
- **Se autentica contra la API mandando el header `x-api-key`** en cada request, con una key de la coleccion
  `apiKeys` de Mongo. Esa key identifica a **un usuario**, y todos los listados de la API son por usuario: el MCP ve
  exactamente lo que ve ese usuario, nada mas.
- **Las tools `run_*` disparan acciones reales e irreversibles** (emitir una factura en ARCA, crear un pedido en
  VELC, cambiar un registro DNS). Estan detras de `MCP_ENABLE_WRITES`, que viene en `false` por default.

Si alguna vez se publica hacia afuera, esto no alcanza: hay que ponerle un reverse proxy con TLS y auth real
adelante (no TLS dentro del proceso Node) y revisar `MCP_ENABLE_WRITES`.

## Tools

### Lectura (siempre disponibles)

| Tool | Args | Devuelve |
| --- | --- | --- |
| `list_automations` | `automation?` | Automatizaciones configuradas del usuario, con sus params y credentialId |
| `list_automation_runs` | `automation?`, `type?`, `status?`, `limit=20` | Historial de ejecuciones, de la mas reciente a la mas vieja |
| `list_automation_credentials` | `automation?` | Credenciales guardadas: `_id`, `name`, `automation`, `type`. **Nunca** los secretos |
| `get_automation_form` | `automation`, `type`, `category=params` | Definicion de campos del formulario. Requiere que el usuario de la API key sea **admin** |
| `query_arca_billing` | `credentialId?` | Total facturado del año en ARCA. No emite nada, pero abre un browser real |

### Ejecucion (solo con `MCP_ENABLE_WRITES=true`)

| Tool | Args | Efecto |
| --- | --- | --- |
| `run_arca_billing` | `amount`, `submit=false`, `credentialId?` | Emite una factura en ARCA. Con `submit=false` completa el formulario pero **no** confirma |
| `run_velc_money_request` | `receiveAmount`, `receiveType`, `name`, `mail`, `phone`, `time`, `submit=false` | Crea un pedido de cambio en VELC. Con `submit=false` no lo envia |
| `run_hostinger_dns_update` | `domain?`, `recordName?`, `ttl?`, `ip?`, `force?`, `credentialId?` | Apunta un registro DNS a una IP. **No tiene modo simulacro** |

Todas devuelven el resultado como JSON en el `content[0].text` del tool result, y lista vacia cuando no hay match.

## Arquitectura

```
cliente MCP --HTTP(streamable)--> consus-automation-mcp --REST(x-api-key)--> consus-automation API --> Mongo
```

- `src/automations/automations.tools.ts` — tools de lectura.
- `src/automations/automations.run.tools.ts` — la consulta de ARCA y las tools de ejecucion.
- `src/automations/automations.service.ts` — un metodo por endpoint de la API.
- `src/api.client.ts` — fetch + cache in-memory con TTL. Un POST invalida el cache entero.
- `src/transports/` — HTTP (stateless) y stdio.

Vive fuera de `server/` a proposito: el server es TypeScript 4.x con `module: commonjs`, y el MCP SDK exporta
subpaths por un `exports` map que exige `moduleResolution: nodenext`. Cambiar eso obligaria a recompilar todo el
server bajo otras reglas de resolucion. El costo es perder el acceso directo a Mongoose y sumar un hop HTTP, que se
compensa con el cache.

## Uso local

```bash
cp .env.example .env     # apunta CONSUS_AUTOMATION_API_URL y pega la API key
npm install
npm run start-dev        # watch con tsx
# o
npm run build && npm start
```

Desde la raiz del repo: `npm run mcp:build`, `npm run mcp:start`, `npm run mcp:dev`.

Health check: `GET http://localhost:8081/health` · Endpoint MCP: `POST http://localhost:8081/mcp`

El health dice si la API responde y si la API key esta seteada — un 401 por key faltante se ve igual que un backend
caido desde afuera.

Para probar las tools a mano: `npx -y @modelcontextprotocol/inspector`

## Deploy

El `docker-compose.yml` de la raiz levanta el servicio `mcp` con el stage `mcp` del `Dockerfile`, publicado en el
puerto **9638** (la app usa el 9635).

```bash
npm run deploy:remote <password> mcp   # redeploya solo el MCP
```

El Dockerfile construye desde un `git clone`, no desde el working tree: **hay que commitear y pushear `mcp/` antes de
deployar**, o el build falla o sube codigo viejo.

## Configuracion

Ver [.env.example](.env.example).

| Variable | Default | Descripcion |
| --- | --- | --- |
| `MCP_TRANSPORT` | `http` | `http` o `stdio` |
| `MCP_PORT` | `8081` | Puerto del transporte HTTP |
| `MCP_PATH` | `/mcp` | Path del endpoint MCP |
| `MCP_CACHE_TTL` | `300` | TTL en segundos del cache |
| `MCP_ENABLE_WRITES` | `false` | Registra las tools `run_*` |
| `CONSUS_AUTOMATION_API_URL` | `http://localhost:8080/consus-automation` | Base url del backend, sin `/api` |
| `CONSUS_AUTOMATION_API_KEY` | — | **Obligatoria.** Se manda como header `x-api-key` |
| `CONSUS_AUTOMATION_API_TIMEOUT` | `120000` | Timeout en ms. Alto: las automatizaciones corren Playwright |

## Registrarlo en Claude Code

```bash
# local, stdio
claude mcp add consus-automation --scope local --env MCP_TRANSPORT=stdio \
  --env CONSUS_AUTOMATION_API_URL=http://localhost:4000/consus-automation \
  --env CONSUS_AUTOMATION_API_KEY=<key> \
  -- node f:/Proyectos/consus-automation/mcp/dist/index.js

# en la LAN, http
claude mcp add --transport http consus-automation-lan http://192.168.1.38:9638/mcp
```

dotenv lee del cwd del proceso, asi que un cliente que arranca `node mcp/dist/index.js` desde la raiz del repo **no**
ve `mcp/.env`: hay que pasar las variables explicitamente como arriba. Hay que reiniciar la sesion para que aparezcan
las tools.
