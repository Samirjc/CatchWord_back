export class ServiceError extends Error {
  constructor(statusCode, body) {
    super(body?.error || 'Service error');
    this.statusCode = statusCode;
    this.body = body;
  }
}
