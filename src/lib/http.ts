import { ZodError } from "zod";

export function toHttpError(error: unknown): { status: number; message: string } {
  if (error instanceof ZodError) {
    return {
      status: 400,
      message: error.issues.map((issue) => issue.message).join(", "),
    };
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    if (message.includes("not found")) {
      return { status: 404, message: error.message };
    }
    if (message.includes("invalid credentials")) {
      return { status: 401, message: error.message };
    }
    if (message.includes("unauthorized")) {
      return { status: 401, message: error.message };
    }
    if (message.includes("forbidden")) {
      return { status: 403, message: error.message };
    }
    if (message.includes("already")) {
      return { status: 409, message: error.message };
    }
    if (message.includes("rate limit")) {
      return { status: 429, message: error.message };
    }

    return { status: 400, message: error.message };
  }

  return { status: 500, message: "Unexpected server error" };
}
