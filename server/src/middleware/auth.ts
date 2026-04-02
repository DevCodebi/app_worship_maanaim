import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthPayload {
  userId: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload;
    }
  }
}

const COOKIE_NAME = "maanaim_token";

function jwtSecret(): string {
  const s = process.env.JWT_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      "[auth] JWT_SECRET ausente ou curto — usando segredo de desenvolvimento. Configure server/.env para produção."
    );
    return "maanaim-dev-jwt-secret-min-32-chars!!";
  }
  throw new Error("JWT_SECRET deve ter pelo menos 16 caracteres");
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, jwtSecret(), { expiresIn: "30d" });
}

/** Front (Vercel) e API (Render) em domínios diferentes exigem SameSite=None. */
function authCookieBase() {
  const production = process.env.NODE_ENV === "production";
  const crossSite =
    process.env.CROSS_SITE_AUTH === "1" ||
    process.env.CROSS_SITE_AUTH === "true";
  if (production && crossSite) {
    return {
      httpOnly: true as const,
      sameSite: "none" as const,
      secure: true as const,
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/" as const,
    };
  }
  return {
    httpOnly: true as const,
    sameSite: "lax" as const,
    secure: production,
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: "/" as const,
  };
}

export function setAuthCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, authCookieBase());
}

export function clearAuthCookie(res: Response) {
  const o = authCookieBase();
  res.clearCookie(COOKIE_NAME, {
    path: o.path,
    httpOnly: o.httpOnly,
    secure: o.secure,
    sameSite: o.sameSite,
  });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: "Não autenticado" });
  }
  try {
    const decoded = jwt.verify(token, jwtSecret()) as AuthPayload;
    req.auth = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Sessão inválida" });
  }
}

export { COOKIE_NAME };
