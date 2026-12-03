'use strict';

const express = require('express');
const createHealthController = require('../controllers/health.controller');

function createHealthRouter({ store }) {
  const router = express.Router();
  const health = createHealthController(store);
  router.get('/', health.check);
  return router;
}

module.exports = createHealthRouter;
