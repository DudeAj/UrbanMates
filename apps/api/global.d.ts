declare module "xss-clean";
declare module "hpp";
declare module "cookie-parser";

import { IUser } from "./models/User";

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

export interface JWTPayload {
  _id: string;
  phoneNumber: string;
  iat: number;
  exp: number;
}
