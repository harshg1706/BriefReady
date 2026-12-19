import crypto from 'node:crypto';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDatabase } from './config/db.js';
import { sanitizeInput } from './middleware/sanitize.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { getHealth } from './controllers/briefController.js';
import briefRoutes from './routes/briefRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'same-origin' },
    referrerPolicy: { policy: 'no-referrer' },
  })
);
const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser tools (curl/Postman) when origin is absent, or allow-listed origins
    if (!origin || env.corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new AppError(403, 'CORS_FORBIDDEN', 'Origin not allowed by CORS policy.'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Device-Id'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '100kb' }));
app.use(mongoSanitize());
app.use(sanitizeInput);

// Safe request tracing without logging raw client text or secrets
app.use((req, res, next) => {
  req.requestId = crypto.randomUUID();
  const startedAt = Date.now();
  res.on('finish', () => {
    logger.info('HTTP request completed', {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });
  next();
});

app.use('/api', apiRateLimiter);

app.get('/api/health', getHealth);
app.use('/api/briefs', briefRoutes);
app.use('/api/chat', chatRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

connectDatabase().finally(() => {
  app.listen(env.port, () => {
    logger.info('BriefReady server started', {
      port: env.port,
      nodeEnv: env.nodeEnv,
      aiProvider: env.aiProvider,
    });
  });
});
