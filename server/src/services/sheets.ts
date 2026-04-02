import { google } from "googleapis";

function getSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!email || !key) return null;

  const auth = new google.auth.JWT({
    email,
    key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

const SHEET_NAME = process.env.GOOGLE_SHEET_TAB_NAME || "Disponibilidades";

export async function appendAvailabilityRows(
  rows: Array<{
    submissionId: string;
    userId: string;
    email: string;
    nome: string;
    funcao: string;
    tipoCulto: string;
    data: string;
    status: string;
    createdAt: string;
  }>
): Promise<{ ok: boolean; skipped?: string }> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const sheets = getSheetsClient();

  if (!spreadsheetId || !sheets) {
    console.warn(
      "[sheets] Planilha não configurada (GOOGLE_SHEETS_SPREADSHEET_ID / service account). Dados permanecem apenas no servidor."
    );
    return { ok: true, skipped: "sheets_not_configured" };
  }

  const values = rows.map((r) => [
    r.submissionId,
    r.userId,
    r.email,
    r.nome,
    r.funcao,
    r.tipoCulto,
    r.data,
    r.status,
    r.createdAt,
  ]);

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${SHEET_NAME}!A:I`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });

  return { ok: true };
}
