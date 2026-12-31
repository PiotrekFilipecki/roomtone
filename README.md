# Roomtone

Roomtone demonstrates an AI chat that reads site data. On the [live demo](https://roomtone.proto.piotrfilipecki.com/), pick booking status, studio search or availability and send the sample question. Compare the answer with the source record and open **View MCP response** to inspect the returned JSON. The chat can also take a question you write yourself.

## Run locally

Requires Node.js 22.18 or newer, with npm. From this directory:

```sh
npm ci && npm run build && npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). For development, run `npm run dev`. The development server does not use HMR, so refresh after changing frontend files.

The catalog works on its own. To run a live AI conversation on localhost, connect an account through AI Wallet or choose OpenRouter in the chat. TensorPass documents [browser and phone setup](https://tensorpass.app/docs/quickstart/react). To use your public TensorPass site key, copy `.env.example` to `.env.local`, set `VITE_TENSORPASS_SITE_KEY`, then rebuild. TensorPass handles account connection and inference. Roomtone's Node process has no model credentials or inference billing.

## MCP tools

The React chat is `AiChatInline` from `@tensorpass/aiconnect-react`. It uses the official TensorPass SDK and connects to the Node MCP server at `/api/mcp` over Streamable HTTP. All three tools read the same fictional Kraków studio data as the frontend. The public site key enables a few guest answers without AI Wallet or sign-in. Visitors can also use their own AI subscription through AI Wallet.

| Tool | Example arguments |
| --- | --- |
| `search_studios` | `{"session":"Vocals","maxRate":120}` |
| `get_studio_availability` | `{"studioId":"close-mic"}` |
| `get_demo_booking_status` | `{"reference":"RT-2048"}` |

## Verify and deploy

```sh
npm run typecheck && npm run lint && npm test && npm run build
```

The tests start a Node server on an ephemeral loopback port and exercise the real endpoint with TensorPass's `McpToolSource`. They require permission to bind a local port.

Deploy the production build and the Node process together. Set `ROOMTONE_ORIGIN` to the canonical HTTPS origin, `PORT` to the private upstream port and `HOST` to the interface the reverse proxy can reach. Preserve the public `Host` header when forwarding. The Node process supplies both the Vite assets and the MCP endpoint. An external deployment needs its own [TensorPass site key](https://tensorpass.app/docs/quickstart/site-key) and a live conversation test on desktop and phone.

`Dockerfile` builds the Vite assets and the Node image. For a container deployment use `docker build -t roomtone:local .`. Pass the public site key with `--build-arg VITE_TENSORPASS_SITE_KEY` when you have one. The example `deploy/compose.yml` assumes a Caddy network named `web` and publishes no container port. `deploy/roomtone.caddy` defines the virtual host and limits request size at the proxy.
