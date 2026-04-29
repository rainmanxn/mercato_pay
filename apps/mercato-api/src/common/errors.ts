export abstract class AppError extends Error {
	constructor(
		public readonly statusCode: number,
		public readonly code: string,
		message: string,
		public readonly details?: unknown,
	) {
		super(message);
		this.name = new.target.name;
	}
}

export class ValidationError extends AppError {
	constructor(message = 'Validation failed', details?: unknown) {
		super(422, 'VALIDATION_ERROR', message, details);
	}
}

export class UnauthorizedError extends AppError {
	constructor(message = 'Unauthorized', details?: unknown) {
		super(401, 'UNAUTHORIZED', message, details);
	}
}

export class ForbiddenError extends AppError {
	constructor(message = 'Forbidden', details?: unknown) {
		super(403, 'FORBIDDEN', message, details);
	}
}

export class NotFoundError extends AppError {
	constructor(message = 'Resource not found', details?: unknown) {
		super(404, 'NOT_FOUND', message, details);
	}
}

export class ConflictError extends AppError {
	constructor(message = 'Conflict', details?: unknown) {
		super(409, 'CONFLICT', message, details);
	}
}
