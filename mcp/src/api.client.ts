import { config } from './config.js';
import { logger } from './logger.js';

interface CacheEntry {
    expiresAt: number;
    value: unknown;
}

export interface ApiCallOptions {
    /** Desactiva el cache para lecturas que tienen que ver estado fresco. */
    cache?: boolean;
}

/** Desenvuelve la cadena de `cause` para exponer el error de red real. */
const describeError = (error: unknown): string => {
    if (!(error instanceof Error)) {
        return String(error);
    }
    const chain: string[] = [error.message];
    let current: unknown = error.cause;
    while (current instanceof Error) {
        const code = (current as NodeJS.ErrnoException).code;
        chain.push(code ? `${code}: ${current.message}` : current.message);
        current = current.cause;
    }
    return chain.join(' <- ');
};

/**
 * Cliente HTTP contra la API de consus-automation.
 *
 * Todos los endpoints estan detras de `validateAuthOrApiKey`, asi que el header
 * `x-api-key` no es opcional: sin el, la API responde 401. La key identifica a
 * UN usuario y todos los listados son por usuario, o sea que este MCP ve
 * exactamente lo que ve ese usuario.
 *
 * OJO con el cache: se indexa SOLO por path, y eso vale unicamente porque hay
 * una sola identidad. Si alguna vez se agrega auth por cliente (un x-api-key o
 * un bearer distinto por request), hay que meter la identidad en la clave o el
 * primero en pedir un path le va a servir sus datos a todos los demas.
 */
export class ApiClient {
    private readonly cache = new Map<string, CacheEntry>();

    private headers(extra?: Record<string, string>): Record<string, string> {
        return {
            accept: 'application/json',
            ...(config.api.apiKey ? { 'x-api-key': config.api.apiKey } : {}),
            ...extra,
        };
    }

    private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
        const url = `${config.api.url}${path}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), config.api.timeout);
        try {
            const response = await fetch(url, {
                method,
                headers: this.headers(body === undefined ? undefined : { 'content-type': 'application/json' }),
                body: body === undefined ? undefined : JSON.stringify(body),
                signal: controller.signal,
            });
            // La API devuelve el detalle del fallo en el body (por ejemplo
            // "Arca credentials not found"); sin el, un 400 no dice nada.
            if (!response.ok) {
                const detail = await response.text().catch(() => '');
                throw new Error(
                    `${method} ${url} -> ${response.status} ${response.statusText}${detail ? ` :: ${detail.slice(0, 500)}` : ''}`,
                );
            }
            return (await response.json()) as T;
        } catch (error) {
            // undici colapsa todo error de red en un "fetch failed" sin contexto;
            // sin la url y el `cause` no hay forma de distinguir un DNS que no
            // resuelve de un connection refused.
            throw new Error(`${method} ${url} failed: ${describeError(error)}`);
        } finally {
            clearTimeout(timeout);
        }
    }

    async get<T>(path: string, { cache = true }: ApiCallOptions = {}): Promise<T> {
        if (cache) {
            const cached = this.cache.get(path);
            if (cached && cached.expiresAt > Date.now()) {
                return cached.value as T;
            }
        }

        const value = await this.request<T>('GET', path);
        if (cache) {
            this.cache.set(path, { value, expiresAt: Date.now() + config.cacheTtl * 1000 });
        }
        logger.info('api fetch ok', { path, items: Array.isArray(value) ? value.length : undefined });
        return value;
    }

    /**
     * Nunca cachea, y ademas invalida el cache entero: una corrida de
     * automatizacion agrega un run al historial y puede cambiar cualquier
     * listado, asi que servir datos previos despues de un POST seria mentir.
     */
    async post<T>(path: string, body: unknown): Promise<T> {
        const value = await this.request<T>('POST', path, body);
        this.clearCache();
        logger.info('api post ok', { path });
        return value;
    }

    clearCache(): void {
        this.cache.clear();
    }

    async health(): Promise<{ ok: boolean; error?: string }> {
        const url = `${config.api.url}/api/health`;
        try {
            const response = await fetch(url);
            if (response.ok) {
                return { ok: true };
            }
            return { ok: false, error: `GET ${url} -> ${response.status} ${response.statusText}` };
        } catch (error) {
            const message = `GET ${url} failed: ${describeError(error)}`;
            logger.warn('health check failed', { error: message });
            return { ok: false, error: message };
        }
    }
}
