# PIX Participants API 🚀

Este projeto foi desenvolvido como parte do **Desafio Técnico Sênior – Backend PIX (Node.js)**.  
O objetivo foi diagnosticar e corrigir um bug intermitente no endpoint de consulta de participantes do PIX, além de evoluir o serviço com boas práticas de arquitetura, testes e documentação.

---

## 🧠 Diagnóstico do Problema

O endpoint original `GET /pix/participants/:ispb` apresentava comportamento intermitente:
- ISPBs válidos retornavam **404** em alguns casos.
- Logs não eram conclusivos.

### Causa identificada
- O serviço consumia dados públicos do Bacen sem tratamento adequado de **cache** e **parsing**.  
- Em alguns momentos, a resposta do Bacen estava incompleta ou o ISPB não era encontrado devido a inconsistências de leitura.  
- Isso gerava falsos negativos (404) mesmo para ISPBs válidos.

---

## ✅ Solução Implementada

1. **Correção do bug**
   - Ajuste no parsing dos dados CSV do Bacen.
   - Normalização dos ISPBs para evitar falhas de comparação.
   - Tratamento de erros e respostas consistentes.

2. **Cache com TTL**
   - Implementado cache em memória com `node-cache`.
   - TTL configurado para reduzir chamadas ao Bacen e aumentar resiliência.

3. **Retry e Timeout**
   - Requisições ao Bacen configuradas com timeout.
   - Retry automático em caso de falha temporária.

4. **Logs estruturados**
   - Utilização do `pino` para logs JSON estruturados.
   - Facilita análise em produção.

5. **Documentação OpenAPI/Swagger**
   - Swagger configurado em `/api-docs`.
   - Endpoints documentados com exemplos de resposta.

---

## 📖 Endpoints

### `GET /`
- Status do serviço.  
**Exemplo de resposta:**
```json
{ "status": "PIX Service is running" }
GET /pix/participants
Lista todos os participantes do PIX.
Exemplo de resposta:

json
[
  {
    "ispb": "12345678",
    "nome": "Banco Exemplo S.A.",
    "tipo": "Banco",
    "status": "Ativo"
  },
  {
    "ispb": "87654321",
    "nome": "Instituição Exemplo LTDA",
    "tipo": "Financeira",
    "status": "Ativo"
  }
]
GET /pix/participants/:ispb
Busca participante pelo ISPB.

Exemplo de resposta (200):

json
{
  "ispb": "12345678",
  "nome": "Banco Exemplo S.A.",
  "tipo": "Banco",
  "status": "Ativo"
}
Exemplo de resposta (404):

json
{ "error": "Participante não encontrado" }

````
🧱 Stack Utilizada
Node.js  18

TypeScript

Express

Jest (testes)

Docker / Docker Compose

Swagger UI (documentação)

Pino (logs estruturados)

Node-cache (cache TTL)

▶️ Como executar
Localmente
bash
npm install
npm run build
npm start
Com Docker
bash
docker-compose up --build
A aplicação ficará disponível em:

Código
http://localhost:3000
Swagger UI:

Código
http://localhost:3000/api-docs
📂 Estrutura do Projeto
Código
src/
  index.ts        # Configuração do Express
  server.ts       # Inicialização do servidor
  swagger.ts      # Configuração do Swagger
  services/       # Lógica de consumo e cache dos dados do Bacen
tests/
  index.test.ts   # Testes do status
  pix.test.ts     # Testes dos endpoints PIX
Dockerfile
docker-compose.yml
tsconfig.json
README.md
CHALLENGE.md
📦 Decisões Técnicas
CommonJS vs ESModules: optamos por CommonJS removendo "type": "module" do package.json para evitar conflitos de execução.

Cache TTL: balanceia performance e atualização dos dados públicos.

Logs estruturados: facilitam análise em ambientes distribuídos.

Swagger: garante documentação viva e testável.

Docker: padroniza ambiente de execução e facilita entrega.

🎯 Diferenciais Implementados
✅ Cache com TTL

✅ Retry e timeout em chamadas externas

✅ Logs estruturados com Pino

✅ Documentação Swagger

✅ Testes unitários e de integração

🧪 Testes
Rodar os testes com:

bash
npm test
Os testes cobrem:

Status do serviço

Listagem de participantes

Busca por ISPB válido

Busca por ISPB inválido

📜 Sobre o desafio
Este projeto foi desenvolvido por Ana Flavia Rodrigues como parte do Desafio Técnico Sênior – Backend PIX (Node.js).
O enunciado original está disponível em CHALLENGE.md.