import type { Funcao, TipoCulto } from "./types.js";

const VOCALISTA_CULTOS: TipoCulto[] = [
  "domingo_manha",
  "domingo_noite",
  "quarta_feira",
];

const INSTRUMENTISTA_CULTOS: TipoCulto[] = ["domingo_noite", "quarta_feira"];

export function cultosForFuncao(funcao: Funcao): TipoCulto[] {
  return funcao === "vocalista" ? [...VOCALISTA_CULTOS] : [...INSTRUMENTISTA_CULTOS];
}

export function isValidFuncaoCulto(funcao: Funcao, tipoCulto: TipoCulto): boolean {
  return cultosForFuncao(funcao).includes(tipoCulto);
}

export const TIPO_CULTO_LABEL: Record<TipoCulto, string> = {
  domingo_manha: "Domingo Manhã",
  domingo_noite: "Domingo Noite",
  quarta_feira: "Quarta-feira",
};
