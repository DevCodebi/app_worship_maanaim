import { Router } from "express";
import { cultosForFuncao, TIPO_CULTO_LABEL } from "../rules.js";
import type { Funcao, TipoCulto } from "../types.js";

const router = Router();

router.get("/cultos/:funcao", (req, res) => {
  const f = req.params.funcao as Funcao;
  if (f !== "instrumentista" && f !== "vocalista") {
    return res.status(400).json({ error: "Função inválida" });
  }
  const cultos = cultosForFuncao(f).map((id) => ({
    id,
    label: TIPO_CULTO_LABEL[id as TipoCulto],
  }));
  return res.json({ cultos });
});

export default router;
