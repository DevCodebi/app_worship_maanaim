export type Funcao = "instrumentista" | "vocalista";

export type TipoCulto =
  | "domingo_manha"
  | "domingo_noite"
  | "quarta_feira";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  createdAt: string;
}

export interface DbSchema {
  users: User[];
  submissions: AvailabilitySubmission[];
}

export interface AvailabilitySelection {
  tipoCulto: TipoCulto;
  dates: string[];
}

export interface AvailabilitySubmission {
  id: string;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  funcao: Funcao;
  /** Disponibilidades por tipo de culto (envio único). */
  selections: AvailabilitySelection[];
  createdAt: string;
}
