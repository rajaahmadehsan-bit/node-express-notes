'use strict';

const express = require('express');
const config = require('./config');
const NoteStore = require('./models/note.store');
const createRouter = require('./routes');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

/**
 * Build an Express app. Dependencies are injectable so tests get a fresh store.
 * @param {{ store?: NoteStore, logRequests?: boolean }} [options]
 */
function createApp(options = {}) {
  const store = options.store || new NoteStore();
  const logRequests = options.logRequests ?? config.logRequests;

  const app = express();
  app.disable('x-powered-by');

  if (logRequests) app.use(requestLogger);
  app.use(express.json({ limit: config.jsonLimit }));

  app.use(createRouter({ store }));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
