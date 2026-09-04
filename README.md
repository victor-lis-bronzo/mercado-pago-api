# Mercado Pago API

Microsserviço em Fastify que expõe endpoints para criação de preferências de pagamento, consulta de status e recebimento de webhooks do Mercado Pago, com verificação de assinatura criptográfica.

## Arquitetura

Serviço único em TypeScript/Fastify, organizado por camadas dentro de `src/`:

- `routes/mercado-pago/` — endpoints de preferência (`create`, `get`) e pagamento (`status`, `webhook`)
- `services/` — integração com o SDK do Mercado Pago
- `schemas/` — validação de entrada/saída com Zod
- `middlewares/` — middleware de log de requisições
- `lib/` — clientes auxiliares (Mercado Pago, Ngrok)
- `config/` — carregamento e validação de variáveis de ambiente
- `errors/` — tratamento de erros (assinatura inválida, não autorizado, não encontrado)

A API expõe documentação Swagger/OpenAPI na rota raiz (`/`). Em desenvolvimento, o serviço usa Ngrok para expor um túnel público (necessário para o Mercado Pago enviar webhooks a um endpoint local).

## Pré-requisitos

- Node.js (imagem Docker usa `node:22-alpine`)
- pnpm
- Conta e credenciais no Mercado Pago
- Conta e authtoken no Ngrok (para testes locais de webhook)

## Variáveis de ambiente

Não há `.env.example` no repositório. As variáveis abaixo são validadas em `src/config/env.ts`:

```
NODE_ENV                       # development | test | production (padrão: development)
PORT                           # padrão: 3333
MERCADO_PAGO_ACCESS_TOKEN
MERCADO_PAGO_WEBHOOK_URL
MERCADO_PAGO_WEBHOOK_SECRET
NGROK_AUTHTOKEN
NGROK_STATIC_DOMAIN
```

## Instalação e execução

```bash
pnpm install

pnpm dev      # inicia com hot-reload (tsx watch)
pnpm build    # build para produção (tsup)
pnpm start    # inicia a versão buildada (dist/app.js)
```

Para subir com Docker:

```bash
pnpm docker-compose
```

## Documentação adicional

- [`docs/ngrok.md`](./docs/ngrok.md) — configuração do Ngrok
- [`docs/mercado-pago.md`](./docs/mercado-pago.md) — integração com a API do Mercado Pago
- [`docs/realizando-pagamento.md`](./docs/realizando-pagamento.md) — fluxo de pagamento
