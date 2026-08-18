/**
 * Typed error thrown by services/controllers and turned into the
 * flat { success:false, code, message } shape by the centralized
 * error handler (src/middleware/errorHandler.ts). Keeps controllers
 * from constructing ad-hoc error responses.
 */
export class AppError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }

  static badRequest(message: string, code = "BAD_REQUEST"): AppError {
    return new AppError(400, code, message);
  }

  static unauthorized(message: string, code = "UNAUTHORIZED"): AppError {
    return new AppError(401, code, message);
  }

  static forbidden(message: string, code = "FORBIDDEN"): AppError {
    return new AppError(403, code, message);
  }

  static conflict(message: string, code = "CONFLICT"): AppError {
    return new AppError(409, code, message);
  }

  static notFound(message: string, code = "NOT_FOUND"): AppError {
    return new AppError(404, code, message);
  }

  static internal(message: string, code = "INTERNAL_ERROR"): AppError {
    return new AppError(500, code, message);
  }
}
