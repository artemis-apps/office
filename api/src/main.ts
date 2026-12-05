import { createLogger, startHttpServer } from '@ismou-workspace/server-kit';
import { openOfficeDatabase } from './database/office-database';
import { createOfficeApp } from './office.app';
import { loadOfficeConfig } from './office.config';

const logger = createLogger({ name: 'office-api' });
const config = loadOfficeConfig();
const { database, close } = openOfficeDatabase(config);
const app = createOfficeApp({ database, config, logger });
startHttpServer({ app, port: config.port, name: 'office-api', logger, onShutdown: close });
