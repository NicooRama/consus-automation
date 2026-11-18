import { config as dotEnvConfig } from "dotenv";
import { ApiLogger } from "@consus/node-core";

const nodeEnv = process.env.NODE_ENV || 'development';

// dotenv-flow-style precedence: load the most specific file first. dotenv does not
// override variables already present in process.env, so earlier files win. This makes
// `.env.<NODE_ENV>.local` take effect (where the real secrets live) instead of only `.env`.
[
    `.env.${nodeEnv}.local`,
    `.env.local`,
    `.env.${nodeEnv}`,
    `.env`,
].forEach((path) => dotEnvConfig({ path }));

export const config = {
    port: process.env.PORT || 5050,
    mongoUri: process.env.MONGO_URI,
    apiKey: process.env.API_KEY,
    /** Orígenes de otros dominios que pueden llamar a la API (separados por coma). El cliente propio no lo necesita. */
    corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map(origin => origin.trim()).filter(Boolean),
    jwtSecret: process.env.JWT_SECRET,
    encryptionKey: process.env.ENCRYPTION_KEY,
    hostinger: {
        // Keeps the DNS record in sync with the public IP of the machine running
        // this server. Runs on the half hour; set to 'false' to turn it off.
        dnsCronEnabled: process.env.HOSTINGER_DNS_CRON_ENABLED !== 'false',
        dnsCron: process.env.HOSTINGER_DNS_CRON || '*/5 * * * *',
    },
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: Number(process.env.REDIS_PORT) || 6379,
        cacheEnabled: process.env.REDIS_CACHE_ENABLED === 'true'
    }
};

// Settings without which some endpoints cannot work. Logged at startup so a
// misconfigured deploy shows up in the logs right away instead of as an
// opaque 500 on the first request that needs them.
const requiredSettings: { name: string; value: unknown; impact: string }[] = [
    { name: 'MONGO_URI', value: config.mongoUri, impact: 'every endpoint that reads or writes data' },
    { name: 'JWT_SECRET', value: config.jwtSecret, impact: 'login and bearer-token authentication' },
    { name: 'ENCRYPTION_KEY', value: config.encryptionKey, impact: 'saving and using credentials with password fields (ARCA, Hostinger)' },
];

export const logMissingConfig = (logger: ApiLogger) => {
    for (const { name, value, impact } of requiredSettings) {
        if (value) continue;
        logger.error(`Missing environment variable ${name}; affects ${impact}`, {
            action: 'CONFIG_CHECK',
            error: new Error(`${name} is not set`),
        });
    }
};
