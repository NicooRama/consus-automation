import mongoose from 'mongoose';
import { config } from "./config";
import { logger } from "./logger";
import { Result } from "@consus/node-core";
import { FormBuilderModel } from "../formBuilders/formBuilders.model";

const START_DB_ACTION = 'START_DB';

export const connectToMongo = async () => {
    if (!config.mongoUri) {
        logger.info('No MONGO_URI configured, skipping database connection', { result: Result.IN_PROGRESS, action: START_DB_ACTION });
        return;
    }
    logger.info('Starting database connection...', { action: START_DB_ACTION, result: Result.IN_PROGRESS });
    try {
        await mongoose.connect(config.mongoUri);
        logger.info('Database connection started...', { action: START_DB_ACTION, result: Result.SUCCESS });
    } catch (error) {
        logger.error('Error ocurred on mongo connection', { error });
    }
};

export const disconnectFromMongo = async () => {
    logger.info('Disconnecting from database...', { action: START_DB_ACTION, result: Result.IN_PROGRESS });
    await mongoose.disconnect();
    logger.info('Disconnected from database...', { action: START_DB_ACTION, result: Result.SUCCESS });
};
