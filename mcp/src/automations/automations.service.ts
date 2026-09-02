import { ApiClient } from '../api.client.js';
import {
    AutomationCredential,
    AutomationInfo,
    AutomationRun,
    CreateArcaBillingParams,
    CreateArcaBillingResult,
    CreateVelcRequestParams,
    CreateVelcRequestResult,
    FormBuilder,
    QueryArcaBillingResult,
    UpdateDnsRecordParams,
    UpdateDnsRecordResult,
} from './automations.types.js';

/** Mongo mete `__v` en cada documento; no le sirve a nadie y cuesta tokens. */
const stripMongoNoise = <T extends object>(doc: T): T => {
    const { __v, ...rest } = doc as T & { __v?: unknown };
    return rest as T;
};

const buildQuery = (params: Record<string, string | undefined>): string => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== '') {
            search.set(key, value);
        }
    }
    const query = search.toString();
    return query ? `?${query}` : '';
};

/**
 * Un metodo por endpoint de la API. Sin logica de negocio: el filtrado vive en
 * las tools para que el cache del ApiClient se comparta entre todas.
 */
export class AutomationsService {
    // El cliente viene de afuera: lleva la identidad del que hizo el request.
    constructor(private readonly api: ApiClient) {}

    async listAutomations(): Promise<AutomationInfo[]> {
        const docs = await this.api.get<AutomationInfo[]>('/api/automations-info');
        return docs.map(stripMongoNoise);
    }

    async listRuns(): Promise<AutomationRun[]> {
        const docs = await this.api.get<AutomationRun[]>('/api/automation-runs');
        return docs.map(stripMongoNoise);
    }

    /**
     * A diferencia del endpoint por id, el listado de la API NO pasa por
     * `stripSecretFields`: devuelve el objeto `credentials` con los passwords
     * encriptados y todo lo demas en claro. Un MCP sin auth no tiene por que
     * exponer nada de eso, asi que se descarta entero aca.
     */
    async listCredentials(): Promise<Omit<AutomationCredential, 'credentials' | 'userId'>[]> {
        const docs = await this.api.get<AutomationCredential[]>('/api/automation-credentials');
        return docs.map((doc) => ({
            _id: doc._id,
            name: doc.name,
            automation: doc.automation,
            type: doc.type,
        }));
    }

    async listFormBuilders(): Promise<FormBuilder[]> {
        const docs = await this.api.get<FormBuilder[]>('/api/form-builders');
        return docs.map(stripMongoNoise);
    }

    async findFormBuilder(automation: string, type: string, category: string): Promise<FormBuilder | null> {
        const doc = await this.api.get<FormBuilder | null>(
            `/api/form-builders${buildQuery({ automation, type, category })}`,
        );
        return doc ? stripMongoNoise(doc) : null;
    }

    /**
     * Sin cache: cada llamada loguea en ARCA con Playwright y deja un run en el
     * historial, asi que servir un valor viejo desincronizaria el historial del
     * resultado que ve el modelo.
     */
    queryArcaBilling(credentialId?: string): Promise<QueryArcaBillingResult> {
        return this.api.get<QueryArcaBillingResult>(`/api/arca/billing${buildQuery({ credentialId })}`, {
            cache: false,
        });
    }

    runArcaBilling(params: CreateArcaBillingParams): Promise<CreateArcaBillingResult> {
        return this.api.post<CreateArcaBillingResult>('/api/arca/billing', params);
    }

    runVelcRequest(params: CreateVelcRequestParams): Promise<CreateVelcRequestResult> {
        return this.api.post<CreateVelcRequestResult>('/api/velc/request', params);
    }

    runHostingerDnsUpdate(params: UpdateDnsRecordParams): Promise<UpdateDnsRecordResult> {
        return this.api.post<UpdateDnsRecordResult>('/api/hostinger/dns', params);
    }

    health(): Promise<{ ok: boolean; error?: string }> {
        return this.api.health();
    }
}
