'use strict';

const HttpError = require('../utils/HttpError');
const { parseBoolean } = require('../utils/query');

function createNotesController(store) {
  function getOr404(id) {
    const note = store.findById(id);
    if (!note) throw HttpError.notFound(`Note not found: ${id}`);
    return note;
  }

  return {
    list(req, res) {
      const { search, tag } = req.query;
      const pinned = parseBoolean(req.query.pinned);

      if (pinned === null) throw HttpError.badRequest('pinned must be "true" or "false"');
      if ((search !== undefined && typeof search !== 'string') || (tag !== undefined && typeof tag !== 'string')) {
        throw HttpError.badRequest('search and tag must be single string values');
      }

      const notes = store.findAll({ search, tag, pinned });
      res.json({ data: notes, count: notes.length });
    },

    get(req, res) {
      res.json({ data: getOr404(req.params.id) });
    },

    create(req, res) {
      const note = store.create(req.body);
      res.status(201).location(`${req.baseUrl}/${note.id}`).json({ data: note });
    },

    replace(req, res) {
      getOr404(req.params.id);
      res.json({ data: store.replace(req.params.id, req.body) });
    },

    update(req, res) {
      getOr404(req.params.id);
      res.json({ data: store.update(req.params.id, req.body) });
    },

    remove(req, res) {
      if (!store.remove(req.params.id)) throw HttpError.notFound(`Note not found: ${req.params.id}`);
      res.status(204).end();
    },
  };
}

module.exports = createNotesController;
