'use strict';

const express = require('express');
const createNotesRouter = require('./notes.routes');
const createHealthRouter = require('./health.routes');

function createRouter({ store }) {
  const router = express.Router();
  router.use('/health', createHealthRouter({ store }));
  router.use('/api/notes', createNotesRouter({ store }));
  return router;
}

module.exports = createRouter;
