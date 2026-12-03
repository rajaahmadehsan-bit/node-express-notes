'use strict';

const { createApp } = require('../../app');
const NoteStore = require('../../models/note.store');

/**
 * Start the app on a random port with a fresh store.
 * @returns {Promise<{ baseUrl: string, store: NoteStore, request: Function, close: Function }>}
 */
async function startTestServer() {
  const store = new NoteStore();
  const app = createApp({ store, logRequests: false });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  /** Small fetch wrapper that serialises JSON bodies and parses JSON responses. */
  async function request(method, path, { body, headers = {}, raw } = {}) {
    const init = { method, headers: { ...headers } };
    if (raw !== undefined) {
      init.body = raw;
    } else if (body !== undefined) {
      init.body = JSON.stringify(body);
      init.headers['content-type'] ??= 'application/json';
    }
    const res = await fetch(baseUrl + path, init);
    const text = await res.text();
    return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
  }

  const close = () =>
    new Promise((resolve, reject) => {
      server.closeAllConnections?.();
      server.close((err) => (err ? reject(err) : resolve()));
    });

  return { baseUrl, store, request, close };
}

module.exports = { startTestServer };
