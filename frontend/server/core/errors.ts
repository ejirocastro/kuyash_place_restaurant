/**
 * Errors the application raises on purpose. Their messages are written for customers and are
 * sent back as is; the HTTP layer maps each to its status code. Anything else that is thrown is
 * treated as unexpected: it is logged, and the customer gets a general "please call us" reply.
 */
export abstract class AppError extends Error {
  abstract readonly status: number;
  abstract readonly code: string;
}

export class ValidationError extends AppError {
  readonly status = 400;
  readonly code = "VALIDATION_FAILED";
}

export class UnauthorizedError extends AppError {
  readonly status = 401;
  readonly code = "UNAUTHORIZED";
}

export class PaymentFailedError extends AppError {
  readonly status = 402;
  readonly code = "PAYMENT_FAILED";
}

/** Signed in, but not allowed to do this (e.g. kitchen staff changing prices) */
export class ForbiddenError extends AppError {
  readonly status = 403;
  readonly code = "FORBIDDEN";
}

export class NotFoundError extends AppError {
  readonly status = 404;
  readonly code = "NOT_FOUND";
}

export class ConflictError extends AppError {
  readonly status = 409;
  readonly code = "CONFLICT";
}

export class PayloadTooLargeError extends AppError {
  readonly status = 413;
  readonly code = "PAYLOAD_TOO_LARGE";
}

export class UnsupportedMediaTypeError extends AppError {
  readonly status = 415;
  readonly code = "UNSUPPORTED_MEDIA_TYPE";
}

export class TooManyRequestsError extends AppError {
  readonly status = 429;
  readonly code = "RATE_LIMITED";
}

/** A service we depend on (such as the payment provider) failed or didn't answer */
export class UpstreamError extends AppError {
  readonly status = 502;
  readonly code = "UPSTREAM_FAILED";
}

/** A feature that is switched off, such as card payment before Paystack is set up */
export class FeatureUnavailableError extends AppError {
  readonly status = 503;
  readonly code = "FEATURE_UNAVAILABLE";
}

/** A required setting is missing. The message is for the logs, never for customers. */
export class ConfigurationError extends Error {
  constructor(setting: string, requirement = "must be set") {
    super(`${setting} ${requirement}`);
    this.name = "ConfigurationError";
  }
}
