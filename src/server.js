import { createServer } from 'node:http';
import { Pool } from 'pg';
import { createApp } from './app.js';
import { initializeDatabase } from './database.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL must be set.');
}

const pool = new Pool({ connectionString });
await initializeDatabase(pool);

const port = Number(process.env.PORT ?? 3000);
const server = createServer(createApp(pool));
server.listen(port, () => {
  console.log(`User API listening on port ${port}`);
});
