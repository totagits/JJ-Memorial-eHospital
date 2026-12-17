import path from 'node:path';
import compression from 'compression';
import express from 'express';
import pg from 'pg';
import { migrateRegistry, registryRoutes } from './registry.mjs';

const app = express();
const dist = path.join(import.meta.dirname, 'dist');
const databaseUrl = process.env.DATABASE_URL;
const expectedStagingDatabase = 'jj_memorial_staging';
if (databaseUrl && (process.env.COOLIFY_FQDN === 'jjmemorial-staging.totag.network' || process.env.COOLIFY_URL === 'https://jjmemorial-staging.totag.network')) {
  const databaseName = new URL(databaseUrl).pathname.replace(/^\//, '');
  if (databaseName !== expectedStagingDatabase) {
    throw new Error(`Refusing to start staging against unexpected database: ${databaseName || '(empty)'}`);
  }
}
const database = databaseUrl ? new pg.Pool({
  connectionString: databaseUrl,
  connectionTimeoutMillis: 2000,
  query_timeout: 2000,
  statement_timeout: 2000,
  max: 2,
}) : null;

database?.on('error', () => console.error('Idle PostgreSQL connection failed'));

app.disable('x-powered-by');
app.use((_request, response, next) => {
  response.set({
    'X-Frame-Options': 'SAMEORIGIN',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  next();
});
app.use(compression());
// Restrict public product showcase: no browser-initiated requests to hospital services.
// The operational /api/registry endpoints and protected staff application stay separate.
app.use(/^\/demo\/?$/, (_request, response, next) => {
  response.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  response.set('Cache-Control', 'no-store');
  next();
});

// Liveness checks the HTTP process only. The isolated public demo does not
// depend on PostgreSQL; database readiness is checked separately below.
app.get('/health/live', (_request,response) => {
  response.set('Cache-Control','no-store');
  response.json({status:'alive'});
});

let registryMigrated=false;
app.get('/health/ready', async (_request, response) => {
  response.set('Cache-Control', 'no-store');
  try {
    if (!database || !registryMigrated) return response.status(503).json({ status: 'unavailable' });
    await database.query('SELECT 1');
    response.json({ status: 'ready' });
  } catch {
    response.status(503).json({ status: 'unavailable' });
  }
});

const registryOrigin = process.env.COOLIFY_FQDN === 'jjmemorial-staging.totag.network'
  || process.env.COOLIFY_URL === 'https://jjmemorial-staging.totag.network'
  ? 'https://jjmemorial-staging.totag.network' : process.env.REGISTRY_ORIGIN;
// Do not make the publicly accessible, fictional-data tour depend on the
// availability of a production-like registry database during container boot.
// All operational APIs fail closed until migrations are complete.
if (registryOrigin && database) {
  void (async () => {
    let retryDelay=5000;
    while (!registryMigrated) {
      try {
        await migrateRegistry(database);
        registryMigrated=true;
        console.log('Registry migrations completed; clinical registry API enabled');
      } catch (error) {
        console.error('Registry initialization unavailable; retaining API 503 and retrying', error?.code || error?.message || 'unknown');
        await new Promise(resolve => setTimeout(resolve,retryDelay));
        retryDelay=Math.min(retryDelay*2,60000);
      }
    }
  })();
}
app.use('/api/registry', (request,response,next) => {
  if (!registryMigrated) {
    response.set('Cache-Control','no-store');
    return response.sendStatus(503);
  }
  next();
}, registryRoutes(database, registryOrigin));

app.use('/assets', express.static(path.join(dist, 'assets'), {
  immutable: true,
  maxAge: '1y',
  fallthrough: false,
}));
app.use(express.static(dist));
app.get('*', (_request, response) => response.sendFile(path.join(dist, 'index.html')));

app.listen(Number(process.env.PORT ?? 80), '0.0.0.0');
