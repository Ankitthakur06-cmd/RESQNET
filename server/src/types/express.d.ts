import type { JwtPayload } from "./auth.types.js";

declare global {
  namespace Express {
    interface Request {
      /** Populated by the `authenticate` middleware after verifying the JWT. */
      auth?: JwtPayload;
    }
  }
}

export {};
