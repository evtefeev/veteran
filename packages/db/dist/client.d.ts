import pg from 'pg';
import * as schema from './schema';
declare const pool: pg.Pool;
export declare const db: import("drizzle-orm/node-postgres").NodePgDatabase<typeof schema>;
export { pool };
export * as schema from './schema';
