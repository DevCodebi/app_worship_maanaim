import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { getDb } from "../db.js";
import {
  setAuthCookie,
  clearAuthCookie,
  signToken,
  requireAuth,
} from "../middleware/auth.js";

const router = Router();

const registerSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().max(255),
  birthDate: z.string().regex(/^\d{2}-\d{2}-\d{4}$/, "Use DD-MM-AAAA"),
  password: z.string().min(8).max(128),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Senhas não conferem",
  path: ["confirmPassword"],
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Dados inválidos",
      details: parsed.error.flatten(),
    });
  }
  const { firstName, lastName, email, birthDate, password } = parsed.data;
  const db = await getDb();
  const exists = db.data.users.some(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (exists) {
    return res.status(409).json({ error: "E-mail já cadastrado" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: randomUUID(),
    email: email.toLowerCase(),
    passwordHash,
    firstName,
    lastName,
    birthDate,
    createdAt: new Date().toISOString(),
  };
  db.data.users.push(user);
  await db.write();
  const token = signToken({ userId: user.id, email: user.email });
  setAuthCookie(res, token);
  return res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      birthDate: user.birthDate,
    },
  });
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "E-mail ou senha inválidos" });
  }
  const { email, password } = parsed.data;
  const db = await getDb();
  const user = db.data.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (!user) {
    return res.status(401).json({ error: "E-mail ou senha incorretos" });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: "E-mail ou senha incorretos" });
  }
  const token = signToken({ userId: user.id, email: user.email });
  setAuthCookie(res, token);
  return res.json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      birthDate: user.birthDate,
    },
  });
});

router.post("/logout", (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get("/me", requireAuth, async (req, res) => {
  const db = await getDb();
  const user = db.data.users.find((u) => u.id === req.auth!.userId);
  if (!user) {
    clearAuthCookie(res);
    return res.status(401).json({ error: "Usuário não encontrado" });
  }
  return res.json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      birthDate: user.birthDate,
    },
  });
});

export default router;
