"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const migrator_1 = require("drizzle-orm/node-postgres/migrator");
const client_1 = require("./client");
async function main() {
    console.log('Running Drizzle migrations...');
    await (0, migrator_1.migrate)(client_1.db, { migrationsFolder: './migrations' });
    console.log('Migrations completed successfully!');
    await client_1.pool.end();
}
main().catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
});
//# sourceMappingURL=migrate.js.map