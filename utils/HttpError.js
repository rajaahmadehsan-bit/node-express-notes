'use strict';

class HttpError extends Error {
  /**
   * @param {number} status HTTP status code
   * @param {string} message Human-readable message
   * @param {unknown} [details] Optional extra info (e.g. validation errors)
   */
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    if (details !== undefined) this.details = details;
  }

  static badRequest(message = 'Bad Request', details) {
    return new HttpError(400, message, details);
  }

  static notFound(message = 'Not Found') {
    return new HttpError(404, message);
  }
}

module.exports = HttpError;
