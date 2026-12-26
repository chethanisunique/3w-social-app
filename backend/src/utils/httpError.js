/** An error carrying the HTTP status that the error handler should send. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
