import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LogoMark } from "../components/LogoMark";
import { Button } from "../components/Button";
import { AppleIcon, GoogleIcon } from "../components/OAuthIcons";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

const labelClass = "block text-sm font-medium text-slate-300";

/** Exibe DD/MM/AAAA com barras; converte para DD-MM-AAAA da API. */
function formatBirthDateBrInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4)
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function birthDateBrToApi(display: string): string | null {
  const m = display.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

export function RegisterPage() {
  const { user, loading, refresh } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/painel" replace />;

  function oauthSoon(provider: string) {
    setErr(null);
    alert(`${provider} será configurado em breve. Use o cadastro manual.`);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const birthApi = birthDateBrToApi(birthDate);
    if (!birthApi) {
      setErr("Informe a data de nascimento completa (DD/MM/AAAA).");
      return;
    }
    setSubmitting(true);
    const r = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        birthDate: birthApi,
        password,
        confirmPassword,
      }),
    });
    setSubmitting(false);
    if (!r.ok) {
      const d = r.data as
        | { details?: { fieldErrors?: Record<string, string[]> } }
        | undefined;
      const flat = d?.details?.fieldErrors;
      const first =
        flat && Object.values(flat).flat()[0]
          ? String(Object.values(flat).flat()[0])
          : null;
      setErr(first || r.error || "Não foi possível cadastrar");
      return;
    }
    await refresh();
    navigate("/painel", { replace: true });
  }

  return (
    <div className="glass-page px-4 py-10">
      <div className="mx-auto w-full max-w-md animate-fade-in">
        <Link
          to="/"
          className="mb-8 inline-block text-sm font-medium text-cyan-300/90 hover:text-cyan-200 hover:underline"
        >
          ← Voltar
        </Link>
        <div className="mb-8 flex flex-col items-center">
          <LogoMark className="mb-4 h-16 w-16" />
          <h1 className="font-display text-2xl text-glass-title">Cadastro</h1>
          <p className="mt-2 text-center text-sm text-slate-400">
            Crie sua conta.
          </p>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <Button
            variant="oauth"
            type="button"
            className="w-full py-2.5"
            onClick={() => oauthSoon("Registrar com Google")}
          >
            <GoogleIcon />
            Google
          </Button>
          <Button
            variant="oauth"
            type="button"
            className="w-full py-2.5"
            onClick={() => oauthSoon("Registrar com Apple")}
          >
            <AppleIcon />
            Apple
          </Button>
        </div>

        <div className="relative mb-6 text-center text-xs text-slate-500">
          <span className="relative z-10 bg-[#0a1628]/90 px-3 backdrop-blur-sm">
            cadastro manual
          </span>
          <span className="glass-divider-line" />
        </div>

        <form onSubmit={onSubmit} className="glass-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Nome
              <input
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="glass-input"
              />
            </label>
            <label className={labelClass}>
              Sobrenome
              <input
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="glass-input"
              />
            </label>
          </div>
          <label className={`${labelClass} mt-4`}>
            E-mail
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input"
            />
          </label>
          <label className={`${labelClass} mt-4`}>
            Data de nascimento (DD/MM/AAAA)
            <input
              type="text"
              inputMode="numeric"
              autoComplete="bday"
              placeholder="DD/MM/AAAA"
              required
              value={birthDate}
              onChange={(e) =>
                setBirthDate(formatBirthDateBrInput(e.target.value))
              }
              maxLength={10}
              className="glass-input"
            />
          </label>
          <label className={`${labelClass} mt-4`}>
            Senha
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input"
            />
          </label>
          <label className={`${labelClass} mt-4`}>
            Confirmar senha
            <input
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="glass-input"
            />
          </label>
          {err ? (
            <p className="mt-3 text-sm text-red-300" role="alert">
              {err}
            </p>
          ) : null}
          <Button
            type="submit"
            variant="primary"
            className="mt-6 w-full"
            loading={submitting}
          >
            Criar conta
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Já tem conta?{" "}
          <Link
            to="/login"
            className="font-semibold text-cyan-300 hover:text-cyan-200 hover:underline"
          >
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
