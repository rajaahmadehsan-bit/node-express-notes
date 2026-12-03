'use strict';

const express = require('express');
const createNotesController = require('../controllers/notes.controller');
const asyncHandler = require('../utils/asyncHandler');
const validateId = require('../middleware/validateId');
const requireJson = require('../middleware/requireJson');
const { validateCreate, validateReplace, validateUpdate } = require('../middleware/validateNote');

function createNotesRouter({ store }) {
  const router = express.Router();
  const notes = createNotesController(store);

  router.param('id', validateId);

  router
    .route('/')
    .get(asyncHandler(notes.list))
    .post(requireJson, validateCreate, asyncHandler(notes.create));

  router
    .route('/:id')
    .get(asyncHandler(notes.get))
    .put(requireJson, validateReplace, asyncHandler(notes.replace))
    .patch(requireJson, validateUpdate, asyncHandler(notes.update))
    .delete(asyncHandler(notes.remove));

  return router;
}

module.exports = createNotesRouter;
