'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const swaggerSpec = require('./docs/swagger');
const { corsOrigin, health } = require('./helpers/deployConfig');

const app = express();

// Render sits behind one proxy; trust it so rate limits see the real client IP.
if (process.env.NODE_ENV === 'production') app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS || 1));
app.disable('x-powered-by');
// Security headers. The API serves JSON plus the Swagger UI, which needs its own inline styles.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      'script-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'", 'https:'],
      'img-src': ["'self'", 'data:', 'https:']
    }
  }
}));
app.use(cors({ origin: corsOrigin() }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (req, res) => {
  res.status(200).json({ message: 'TeA API is running' });
});

app.get('/health', health);

app.use(routes);
app.use(errorHandler);

module.exports = app;
