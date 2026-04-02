import { Router } from "express";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { getDb } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { isValidFuncaoCulto } from "../rules.js";
import { appendAvailabilityRows } from "../services/sheets.js";
import type {
  AvailabilitySubmission,
  Funcao,
  TipoCulto,
} from "../types.js";

const router = Router();

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const selectionSchema = z.object({
  tipoCulto: z.enum(["domingo_manha", "domingo_noite", "quarta_feira"]),
  dates: z.array(z.string().regex(dateRegex)).max(62),
});

const submitSchema = z.object({
  funcao: z.enum(["instrumentista", "vocalista"]),
  selections: z.array(selectionSchema).min(1).max(5),
});

function isWednesdayOrSunday(isoDate: string): boolean {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay();
  return day === 0 || day === 3;
}

function mergeSelections(
  raw: { tipoCulto: TipoCulto; dates: string[] }[]
): { tipoCulto: TipoCulto; dates: string[] }[] {
  const map = new Map<TipoCulto, Set<string>>();
  for (const row of raw) {
    if (row.dates.length === 0) continue;
    let set = map.get(row.tipoCulto);
    if (!set) {
      set = new Set();
      map.set(row.tipoCulto, set);
    }
    for (const d of row.dates) set.add(d);
  }
  return [...map.entries()].map(([tipoCulto, set]) => ({
    tipoCulto,
    dates: [...set].sort(),
  }));
}

router.post("/submit", requireAuth, async (req, res) => {
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Dados inválidos",
      details: parsed.error.flatten(),
    });
  }
  const { funcao, selections: rawSelections } = parsed.data as {
    funcao: Funcao;
    selections: { tipoCulto: TipoCulto; dates: string[] }[];
  };

  const selections = mergeSelections(rawSelections);
  if (selections.length === 0) {
    return res.status(400).json({
      error: "Inclua ao menos uma data em algum tipo de culto",
    });
  }

  for (const { tipoCulto, dates } of selections) {
    if (!isValidFuncaoCulto(funcao, tipoCulto)) {
      return res.status(400).json({
        error: `Tipo de culto não permitido para sua função: ${tipoCulto}`,
      });
    }
    const invalidDays = dates.filter((dt) => !isWednesdayOrSunday(dt));
    if (invalidDays.length > 0) {
      return res.status(400).json({
        error: "Apenas quartas-feiras e domingos são permitidos",
        invalidDays,
      });
    }
  }

  const db = await getDb();
  const user = db.data.users.find((u) => u.id === req.auth!.userId);
  if (!user) {
    return res.status(401).json({ error: "Usuário não encontrado" });
  }

  const submissionId = randomUUID();
  const createdAt = new Date().toISOString();
  const nome = `${user.firstName} ${user.lastName}`.trim();

  db.data.submissions.push({
    id: submissionId,
    userId: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    funcao,
    selections,
    createdAt,
  });
  await db.write();

  const sheetRows = selections.flatMap(({ tipoCulto, dates }) =>
    dates.map((data) => ({
      submissionId,
      userId: user.id,
      email: user.email,
      nome,
      funcao,
      tipoCulto,
      data,
      status: "Disponível",
      createdAt,
    }))
  );

  try {
    const sheetResult = await appendAvailabilityRows(sheetRows);
    return res.status(201).json({
      ok: true,
      submissionId,
      message: "Disponibilidade registrada com sucesso",
      sheets: sheetResult.skipped ? "local_only" : "synced",
    });
  } catch (e) {
    console.error("[availability] Erro ao gravar na planilha:", e);
    return res.status(201).json({
      ok: true,
      submissionId,
      message:
        "Salvo no servidor, mas houve falha ao sincronizar com o Google Sheets. Tente novamente ou contate o administrador.",
      sheets: "error",
    });
  }
});

function submissionForClient(s: AvailabilitySubmission) {
  const row = s as AvailabilitySubmission & {
    tipoCulto?: TipoCulto;
    dates?: string[];
  };
  const legacy =
    Array.isArray(row.selections) === false &&
    row.tipoCulto &&
    Array.isArray(row.dates);
  if (legacy) {
    return {
      id: row.id,
      userId: row.userId,
      email: row.email,
      firstName: row.firstName,
      lastName: row.lastName,
      funcao: row.funcao,
      selections: [{ tipoCulto: row.tipoCulto, dates: row.dates! }],
      createdAt: row.createdAt,
    };
  }
  return row;
}

router.get("/me", requireAuth, async (req, res) => {
  const db = await getDb();
  const list = db.data.submissions
    .filter((s) => s.userId === req.auth!.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((s) => submissionForClient(s as AvailabilitySubmission));
  return res.json({ submissions: list });
});

export default router;
