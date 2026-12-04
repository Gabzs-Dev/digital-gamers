import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import {
  collectDefaultMetrics,
  Counter,
  Histogram,
  Registry,
} from 'prom-client';

const app = express();
const port = Number(process.env.PORT || 3000);
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(currentDir, 'dist');

const registry = new Registry();
registry.setDefaultLabels({ app: 'digital-gamers' });
collectDefaultMetrics({ register: registry, prefix: 'digital_gamers_' });

const httpRequestsTotal = new Counter({
  name: 'digital_gamers_http_requests_total',
  help: 'Total de requisicoes HTTP recebidas pela aplicacao.',
  labelNames: ['method', 'route', 'status_code'],
  registers: [registry],
});

const httpRequestDuration = new Histogram({
  name: 'digital_gamers_http_request_duration_seconds',
  help: 'Duracao das requisicoes HTTP em segundos.',
  labelNames: ['method', 'route'],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5],
  registers: [registry],
});

const checkoutFailuresTotal = new Counter({
  name: 'digital_gamers_checkout_failures_total',
  help: 'Quantidade de falhas controladas no endpoint demonstrativo de checkout.',
  registers: [registry],
});

function routeLabel(req) {
  if (req.path === '/health') return '/health';
  if (req.path === '/metrics') return '/metrics';
  if (req.path === '/api/checkout') return '/api/checkout';
  if (req.path.startsWith('/api/')) return '/api/*';
  return '/static';
}

function writeStructuredLog(entry) {
  // Uma linha JSON por requisicao: facil de pesquisar e correlacionar pelo trace_id.
  process.stdout.write(`${JSON.stringify(entry)}\n`);
}

app.use(express.json());

app.use((req, res, next) => {
  req.traceId = randomUUID();
  res.setHeader('X-Trace-ID', req.traceId);
  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationSeconds = Number(process.hrtime.bigint() - startedAt) / 1e9;
    const route = routeLabel(req);
    const statusCode = String(res.statusCode);

    httpRequestsTotal.inc({ method: req.method, route, status_code: statusCode });
    httpRequestDuration.observe({ method: req.method, route }, durationSeconds);

    const level = res.statusCode >= 500 ? 'ERROR' : res.statusCode >= 400 ? 'WARN' : 'INFO';
    writeStructuredLog({
      timestamp: new Date().toISOString(),
      level,
      action: req.path === '/api/checkout' ? 'checkout' : 'http_request',
      error_code: res.locals.errorCode || null,
      message: `${req.method} ${route} finalizado com HTTP ${statusCode}`,
      trace_id: req.traceId,
      method: req.method,
      route,
      status_code: res.statusCode,
      duration_ms: Number((durationSeconds * 1000).toFixed(2)),
    });
  });

  next();
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'digital-gamers' });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', registry.contentType);
  res.end(await registry.metrics());
});

// Endpoint demonstrativo: nao processa pedidos nem pagamentos reais.
app.post('/api/checkout', (req, res) => {
  const simulateError = req.query.simulate_error === 'true'
    || req.body?.simulate_error === true;

  if (simulateError) {
    res.locals.errorCode = 'DB_TIMEOUT';
    checkoutFailuresTotal.inc();
    return res.status(503).json({
      status: 'error',
      error_code: 'DB_TIMEOUT',
      message: 'Falha controlada na comunicacao com o servico de dados.',
      trace_id: req.traceId,
    });
  }

  return res.status(200).json({
    status: 'demo_ok',
    message: 'Checkout demonstrativo concluido. Nenhum pagamento foi realizado.',
    trace_id: req.traceId,
  });
});

app.use(express.static(distDir));
app.use((req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.use((err, req, res, next) => {
  res.locals.errorCode = 'INTERNAL_ERROR';
  writeStructuredLog({
    timestamp: new Date().toISOString(),
    level: 'ERROR',
    action: 'unhandled_error',
    error_code: 'INTERNAL_ERROR',
    message: err.message || 'Erro interno da aplicacao',
    trace_id: req.traceId || null,
  });
  if (res.headersSent) return next(err);
  return res.status(500).json({
    status: 'error',
    error_code: 'INTERNAL_ERROR',
    message: 'Erro interno da aplicacao.',
    trace_id: req.traceId || null,
  });
});

app.listen(port, '0.0.0.0', () => {
 writeStructuredLog({
  timestamp: new Date().toISOString(),
  level: 'ERROR',
  action: 'unhandled_error',
  error_code: 'INTERNAL_ERROR',
  message: 'Falha interna da aplicacao. Detalhes tecnicos omitidos por seguranca.',

});
});