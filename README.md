# Maanaim Worship

Webapp para disponibilidade da escala do ministério de louvor: **React (Vite)** + **Node (Express)** + **Google Sheets** (opcional) + armazenamento local em `server/data/db.json`.

## Como rodar

1. Na raiz do projeto:

   ```bash
   npm install
   ```

2. (Opcional) Copie `server/.env.example` para `server/.env` e ajuste `JWT_SECRET` e variáveis do Google.

3. Desenvolvimento (API na porta **4000**, site na **5173**):

   ```bash
   npm run dev
   ```

4. Abra [http://localhost:5173](http://localhost:5173).

Sem `.env`, a API usa um segredo JWT apenas para desenvolvimento (veja aviso no console).

## Google Sheets

1. Crie uma planilha e uma aba chamada `Disponibilidades` (ou o nome em `GOOGLE_SHEET_TAB_NAME`).
2. Na primeira linha, cabeçalhos sugeridos:  
   `submission_id | user_id | email | nome | funcao | tipo_culto | data | status | created_at`
3. Crie uma conta de serviço no Google Cloud, habilite **Google Sheets API**, baixe a chave JSON.
4. Compartilhe a planilha com o e-mail da service account (editor).
5. Preencha no `server/.env`: `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` (com `\n` nas quebras de linha da chave).

## Produção

- `npm run build` — gera `server/dist` e `client/dist`.
- Sirva o frontend estático e execute `npm run start -w server` (ou `node server/dist/index.js`) com `CLIENT_URL` apontando para o domínio real do site.
