# Roomtone

Local portfolio demo for the Contra TensorPass brief. React 19 and Vite frontend, SCSS Modules, Node.js and the official MCP TypeScript SDK. English UI. All studios, slots and references are fictional public demo data. There is no account database, booking write, payment or server-side model billing.

The app and `/api/mcp` use the same origin. MCP tools read the same catalog as the React app. AI Connect offers free guest answers when built with the public TensorPass site key. Visitors can also connect their own AI account. Verify the three tools over HTTP and the SDK integration separately.

Commands `npm run dev`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm start`.

## Design lock · 2026-12-31

Analog studio session sheets. Baskerville display, Avenir Next body, Menlo for rates and times. Warm paper, graphite and a vermilion accent. An asymmetric photo and type cover sits above a ruled studio list and the darker console-style chat header. Layout variance 7/10, motion 1/10, density 5/10. Keep short functional labels and visible keyboard focus.

## Status · 2026-12-31

The public demo is deployed. Live answers using the booking MCP tool were verified through AI Wallet and in a guest browser without AI Wallet. The chat header describes guest access in builds with a site key. Tests call the real MCP endpoint using `McpToolSource`.

The VPS deployment uses a dedicated Docker container on the existing `web` network, a single Caddy virtual host and an image tagged by Git revision. Pass the public `VITE_TENSORPASS_SITE_KEY` when building the production image. The application adds no new billed service.
