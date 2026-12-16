import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { initializeDatabase } from '../src/database.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL must be set to run integration tests.');
}

const pool = new Pool({ connectionString });
let server;
let baseUrl;

before(async () => {
  await initializeDatabase(pool);
  server = createServer(createApp(pool));
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
    });
  }
  await pool.end();
});

test('POST /users creates and persists a user in PostgreSQL', async () => {
  const email = `integration-${randomUUID()}@example.com`;

  try {
    const response = await fetch(`${baseUrl}/users`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Integration Test User',
        email,
        password: 'secure-test-password'
      })
    });

    assert.equal(response.status, 201);
    const body = await response.json();
    assert.equal(body.user.name, 'Integration Test User');
    assert.equal(body.user.email, email);
    assert.ok(body.user.id);
    assert.equal('password_hash' in body.user, false);

    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash FROM users WHERE email = $1',
      [email]
    );
    assert.equal(rows.length, 1);
    assert.equal(rows[0].name, 'Integration Test User');
    assert.ok(rows[0].password_hash);
    assert.notEqual(rows[0].password_hash, 'secure-test-password');
  } finally {
    await pool.query('DELETE FROM users WHERE email = $1', [email]);
  }
});
