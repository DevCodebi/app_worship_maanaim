import { Link, Navigate } from "react-router-dom";
import { LogoMark } from "../components/LogoMark";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";

export function HomePage() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to="/painel" replace />;

  return (
    <div className="glass-page">
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 py-16 text-center animate-fade-in">
        <div className="glass-card w-full max-w-sm px-8 py-12 sm:max-w-md sm:px-10 sm:py-14">
          <LogoMark className="mx-auto mb-10" />
          <h1 className="font-display text-2xl leading-tight text-glass-title sm:text-3xl">
            Bem-vindo ao Maanaim Worship App
          </h1>
          <div className="mt-12 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/login" className="flex-1 sm:flex-initial sm:min-w-[140px]">
              <Button variant="primary" className="w-full">
                Entrar
              </Button>
            </Link>
            <Link
              to="/cadastro"
              className="flex-1 sm:flex-initial sm:min-w-[140px]"
            >
              <Button variant="secondary" className="w-full">
                Cadastre-se
              </Button>
            </Link>
          </div>
        </div>
        <footer className="mt-10 flex flex-col items-center gap-1 text-xs text-slate-500">
          <p>Maanaim Worship App</p>
          <p className="text-slate-600">
            develop by <span className="text-cyan-500/80">DevCode</span>
          </p>
        </footer>
      </main>
    </div>
  );
}
