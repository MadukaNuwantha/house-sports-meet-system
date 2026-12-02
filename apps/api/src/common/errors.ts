import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import type { Response } from "express";
import type { ApiError } from "@hss/shared";

/** An error with a stable `code` the UI can switch on, and a message a person can read. */
export class AppError extends HttpException {
  constructor(status: number, code: string, message: string) {
    super({ code, message } satisfies ApiError, status);
  }
}

const DEFAULT_CODES: Record<number, string> = { 400: "invalid", 401: "signed_out", 403: "forbidden", 404: "not_found", 409: "conflict", 503: "unavailable" };

/** Every error leaves the API in one shape: { code, message }. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse() as Partial<ApiError> & { message?: string | string[] };
      const message = Array.isArray(body.message) ? body.message.join(", ") : (body.message ?? exception.message);
      res.status(status).json({ code: body.code ?? DEFAULT_CODES[status] ?? "error", message, ...(body.code === undefined && "status" in body ? body : {}) });
      return;
    }
    console.error(exception);
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ code: "server_error", message: "Something went wrong. Try again." });
  }
}
