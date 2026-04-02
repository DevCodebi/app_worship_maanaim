import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LogoMark } from "../components/LogoMark";
import { Button } from "../components/Button";
import { AppleIcon, GoogleIcon } from "../components/OAuthIcons";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

const labelClass = "block text-sm font-medium text-slate-300";

export function LoginPage() {
  const { user, loading, refresh } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/painel" replace />;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);
    const r = await api<{ user: unknown }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setSubmitting(false);
    if (!r.ok) {
      setErr(r.error || "Não foi possível entrar");
      return;
    }
    await refresh();
    navigate("/painel", { replace: true });
  }

  function oauthSoon(provider: string) {
    setErr(null);
    alert(
      `${provider} será configurado em breve. Use e-mail e senha por enquanto.`
    );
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
          <h1 className="font-display text-2xl text-glass-title">Entrar</h1>
          <p className="mt-2 text-center text-sm text-slate-400">
            Acesse com sua conta.
          </p>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <Button
            variant="oauth"
            type="button"
            className="w-full py-2.5"
            onClick={() => oauthSoon("Login com Google")}
          >
            <GoogleIcon />
            Google
          </Button>
          <Button
            variant="oauth"
            type="button"
            className="w-full py-2.5"
            onClick={() => oauthSoon("Login com Apple")}
          >
            <AppleIcon />
            Apple
          </Button>
        </div>

        <div className="relative mb-6 text-center text-xs text-slate-500">
          <span className="relative z-10 bg-[#0a1628]/90 px-3 backdrop-blur-sm">
            ou com e-mail
          </span>
          <span className="glass-divider-line" />
        </div>

        <form onSubmit={onSubmit} className="glass-card p-6">
          <label className={labelClass}>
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
            Senha
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            Entrar
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Não tem conta?{" "}
          <Link
            to="/cadastro"
            className="font-semibold text-cyan-300 hover:text-cyan-200 hover:underline"
          >
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
}
