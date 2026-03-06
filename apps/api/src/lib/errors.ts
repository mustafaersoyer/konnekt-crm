export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly type: string = "about:blank",
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    const detail = id ? `${resource} with id '${id}' not found` : `${resource} not found`;
    super(404, detail, "not-found");
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message, "conflict");
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to perform this action") {
    super(403, message, "forbidden");
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(401, message, "unauthorized");
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(422, message, "validation-error");
  }
}

export class InternalError extends AppError {
  constructor(message = "An unexpected error occurred") {
    super(500, message, "internal-error");
  }
}
