import { config as dotEnvConfig } from "dotenv";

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
