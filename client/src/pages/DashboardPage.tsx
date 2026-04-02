import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, type CultoOption, type Funcao, type TipoCulto } from "../api";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/Button";
import { ScheduleCalendar, toISODateLocal } from "../components/ScheduleCalendar";

function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [funcao, setFuncao] = useState<Funcao | "">("");
  const [activeCulto, setActiveCulto] = useState<TipoCulto | "">("");
  const [cultos, setCultos] = useState<CultoOption[]>([]);
  const [datesByCulto, setDatesByCulto] = useState<
    Partial<Record<TipoCulto, string[]>>
  >({});
  const [loadingCultos, setLoadingCultos] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const minDate = useMemo(() => toISODateLocal(new Date()), []);

  const loadCultos = useCallback(async (f: Funcao) => {
    setLoadingCultos(true);
    const r = await api<{ cultos: CultoOption[] }>(`/api/cultos/${f}`);
    setLoadingCultos(false);
    if (r.ok && r.data?.cultos) setCultos(r.data.cultos);
    else setCultos([]);
  }, []);

  useEffect(() => {
    if (!funcao) {
      setCultos([]);
      setActiveCulto("");
      setDatesByCulto({});
      return;
    }
    setCultos([]);
    setDatesByCulto({});
    setActiveCulto("");
    loadCultos(funcao);
  }, [funcao, loadCultos]);

  useEffect(() => {
    if (cultos.length === 0) return;
    setDatesByCulto((prev) => {
      const next: Partial<Record<TipoCulto, string[]>> = {};
      for (const c of cultos) {
        next[c.id] = prev[c.id] ?? [];
      }
      return next;
    });
    setActiveCulto((prev) =>
      prev && cultos.some((c) => c.id === prev) ? prev : cultos[0]!.id
    );
  }, [cultos]);

  const activeDates = activeCulto ? (datesByCulto[activeCulto] ?? []) : [];

  const otherSelectedDates = useMemo(() => {
    if (!activeCulto) return [];
    const set = new Set<string>();
    for (const c of cultos) {
      if (c.id === activeCulto) continue;
      for (const d of datesByCulto[c.id] ?? []) set.add(d);
    }
    return [...set];
  }, [activeCulto, cultos, datesByCulto]);

  const selectionsForSubmit = useMemo(() => {
    return cultos
      .map((c) => ({
        tipoCulto: c.id,
        dates: [...(datesByCulto[c.id] ?? [])].sort(),
      }))
      .filter((s) => s.dates.length > 0);
  }, [cultos, datesByCulto]);

  const summaryLines = useMemo(() => {
    return selectionsForSubmit.map((s) => {
      const label =
        cultos.find((c) => c.id === s.tipoCulto)?.label ?? s.tipoCulto;
      const formatted = s.dates.map((iso) =>
        parseISODate(iso).toLocaleDateString("pt-BR")
      );
      return { label, formatted };
    });
  }, [selectionsForSubmit, cultos]);

  function setActiveCultoDates(next: string[]) {
    if (!activeCulto) return;
    setDatesByCulto((prev) => ({ ...prev, [activeCulto]: next }));
  }

  async function onSubmit() {
    setBanner(null);
    if (!funcao || selectionsForSubmit.length === 0) {
      setBanner({
        type: "err",
        text: "Selecione sua atuação e marque ao menos uma data em algum culto.",
      });
      return;
    }
    setSubmitting(true);
    const r = await api<{
      message?: string;
      sheets?: string;
    }>("/api/availability/submit", {
      method: "POST",
      body: JSON.stringify({ funcao, selections: selectionsForSubmit }),
    });
    setSubmitting(false);
    if (!r.ok) {
      setBanner({ type: "err", text: r.error || "Falha ao enviar." });
      return;
    }
    const msg = r.data?.message || "Enviado com sucesso.";
    const extra =
      r.data?.sheets === "local_only"
        ? " (salvo no servidor; configure a planilha para sincronizar)"
        : r.data?.sheets === "error"
          ? " Verifique a integração com o Google Sheets."
          : "";
    setBanner({ type: "ok", text: msg + extra });
    const empty: Partial<Record<TipoCulto, string[]>> = {};
    for (const c of cultos) empty[c.id] = [];
    setDatesByCulto(empty);
  }

  const showCalendar = Boolean(funcao && activeCulto && cultos.length > 0);

  return (
    <div className="glass-page pb-16 pt-8">
      <div className="mx-auto max-w-lg px-4 animate-fade-in sm:max-w-xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-cyan-400/80">
              Painel
            </p>
            <h1 className="font-display text-2xl text-glass-title">
              Olá, {user?.firstName}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Selecione sua atuação, o culto e as datas de disponibilidade
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/">
              <Button variant="ghost" className="py-2 text-sm">
                Início
              </Button>
            </Link>
            <Button
              variant="secondary"
              className="py-2 text-sm"
              type="button"
              onClick={() => logout()}
            >
              Sair
            </Button>
          </div>
        </header>

        {banner ? (
          <div
            role="status"
            className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
              banner.type === "ok"
                ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                : "border-red-400/40 bg-red-500/10 text-red-100"
            }`}
          >
            {banner.text}
          </div>
        ) : null}

        <section className="glass-card p-5 sm:p-6">
          <h2 className="text-sm font-semibold tracking-wide text-cyan-200/90">
            Atuação
          </h2>
          <select
            value={funcao}
            onChange={(e) => setFuncao(e.target.value as Funcao | "")}
            className="glass-select"
          >
            <option value="">Selecione…</option>
            <option value="instrumentista">Instrumentista</option>
            <option value="vocalista">Vocalista</option>
          </select>

          {funcao ? (
            <>
              <h2 className="mt-8 text-sm font-semibold tracking-wide text-cyan-200/90">
                Culto
              </h2>
              {loadingCultos ? (
                <p className="mt-2 text-sm text-slate-500">Carregando…</p>
              ) : (
                <select
                  value={activeCulto}
                  onChange={(e) =>
                    setActiveCulto(e.target.value as TipoCulto | "")
                  }
                  className="glass-select"
                >
                  {cultos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                      {(datesByCulto[c.id]?.length ?? 0) > 0
                        ? ` (${datesByCulto[c.id]!.length} data(s))`
                        : ""}
                    </option>
                  ))}
                </select>
              )}
            </>
          ) : null}

          {showCalendar ? (
            <div className="mt-8">
              <h2 className="mb-3 text-sm font-semibold text-cyan-200/90">
                Datas ·{" "}
                {cultos.find((c) => c.id === activeCulto)?.label ?? "culto"}
              </h2>
              <ScheduleCalendar
                selected={activeDates}
                onChange={setActiveCultoDates}
                minDate={minDate}
                otherSelectedDates={otherSelectedDates}
              />

              {summaryLines.length > 0 ? (
                <div className="mt-8 glass-card-inner p-4">
                  <h3 className="text-sm font-semibold text-cyan-200/90">
                    Resumo antes de enviar
                  </h3>
                  <ul className="mt-3 space-y-3 text-sm text-slate-300">
                    {summaryLines.map((line) => (
                      <li key={line.label}>
                        <span className="font-medium text-cyan-300/95">
                          {line.label}
                        </span>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {line.formatted.map((d) => (
                            <span
                              key={d}
                              className="rounded-full border border-cyan-500/25 bg-slate-950/40 px-2.5 py-0.5 text-xs font-medium text-slate-200"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-6 text-center text-sm text-slate-500">
                  Nenhuma data ainda. Marque pelo menos uma data em um ou mais
                  cultos.
                </p>
              )}

              <Button
                type="button"
                variant="primary"
                className="mt-6 w-full"
                loading={submitting}
                onClick={onSubmit}
              >
                Enviar tudo
              </Button>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
