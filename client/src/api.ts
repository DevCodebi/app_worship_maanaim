/** Em produção (Vercel), defina VITE_API_URL = URL da API (Render), sem barra no final. */
export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL as string | undefined;
  if (!raw || typeof raw !== "string") return "";
  return raw.replace(/\/+$/, "");
}

function resolveApiUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = getApiBaseUrl();
  if (!base) return path;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}

const jsonHeaders = { "Content-Type": "application/json" };

export async function api<T>(
  path: string,
  init?: RequestInit
): Promise<{
  ok: boolean;
  data?: T;
  error?: string;
  status: number;
}> {
  const url = resolveApiUrl(path);
  const hasBody = init?.body != null && init.body !== "";
  const res = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      ...(hasBody ? jsonHeaders : {}),
      ...init?.headers,
    },
  });
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = { error: text || "Resposta inválida" };
  }
  const obj = body as { error?: string; message?: string };
  if (!res.ok) {
    return {
      ok: false,
      error: obj?.error || obj?.message || `Erro ${res.status}`,
      status: res.status,
      data: body as T,
    };
  }
  return { ok: true, data: body as T, status: res.status };
}

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  birthDate: string;
};

export type Funcao = "instrumentista" | "vocalista";
export type TipoCulto =
  | "domingo_manha"
  | "domingo_noite"
  | "quarta_feira";

export type CultoOption = { id: TipoCulto; label: string };
