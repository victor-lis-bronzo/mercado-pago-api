# Mercado Pago API

Taking a payment with Mercado Pago takes more than one call. You create a payment link, wait for a notification, make sure it really came from Mercado Pago, and only then ask for the status of the payment. During development there is one more step, because Mercado Pago cannot reach `localhost`.

This small service does those steps, so another application only needs simple HTTP calls. It is written in TypeScript with Fastify and validates every request with Zod.

## How a payment works

```mermaid
sequenceDiagram
    participant App as Your application
    participant S as This service
    participant MP as Mercado Pago
    App->>S: POST /payment
    S->>MP: create a preference
    S-->>App: payment_url
    Note over App,MP: the customer pays at payment_url
    MP->>S: POST /payment/webhook (signed)
    S->>S: check the signature
    S->>MP: get the payment status
    S-->>MP: 200, or 401 if the signature is wrong
```

The webhook signature is an HMAC-SHA256 made with a secret that only you and Mercado Pago know. Without this check, anyone who finds the address could send a false notification.

## Endpoints

| Method and path | What it does |
| --- | --- |
| `POST /payment` | Creates a payment preference from `id`, `description`, `quantity` and `unit_price`, and returns `preference_id` and `payment_url` |
| `POST /payment/webhook` | Receives the notifications of Mercado Pago |
| `GET /payment/:status` | Return page after the payment; answers with the status in the path |
| `GET /` | Swagger documentation |

## Running it

You need Node.js 22, pnpm, a Mercado Pago developer account and an Ngrok account. Ngrok gives your computer the public address that the webhook needs. The service always opens this tunnel when it starts.

```bash
cp .env.example .env   # fill in your credentials
pnpm install
pnpm dev
```

For the built version, use `pnpm build && pnpm start`. With Docker, run `pnpm docker-compose`; the service is published on port 3030.

Tests need no credentials:

```bash
pnpm test
```

## Limitations

- The service does not store anything. The webhook logs the status and returns it, so saving the order is up to your application.
- The service has no authentication of its own. Do not expose anything but the webhook to the internet.
- There is also a `GET /payment` route, meant to return the status of a payment, but it does not work yet: it accepts `preference_id` and then looks for `payment_id`.

## More documentation

In Portuguese: [Ngrok](docs/ngrok.md), [Mercado Pago credentials and integration](docs/mercado-pago.md) and [making a test payment](docs/realizando-pagamento.md).

## License

[MIT](LICENSE)
