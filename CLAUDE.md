# Roomtone

Local portfolio demo for the Contra TensorPass brief. React 19 and Vite frontend, SCSS Modules, Node.js and the official MCP TypeScript SDK. English UI. All studios, slots and references are fictional public demo data. There is no account database, booking write, payment or server-side model billing.

The app and `/api/mcp` use the same origin. MCP tools read the same catalog as the React app. AI Connect offers free guest answers when built with the public TensorPass site key. Visitors can also connect their own AI account. Verify the three tools over HTTP and the SDK integration separately.

Commands `npm run dev`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm start`.

## Design lock · 2026-12-31

Lead with the live TensorPass and MCP test. Use Fahkwang for display, Atkinson Hyperlegible Next for the interface and Menlo for tool metadata. Fonts are self-hosted with OFL licenses. Use plum for the source record, light lavender for the chat and gold for the send action. No generated photography. Keep the three example questions and the current data sample beside the real chat. Layout variance 6/10, motion 1/10, density 6/10.

## Status · 2026-12-31

The public demo supports AI Wallet and guest answers. The test panel sends three curated questions through the actual SDK and renders MCP JSON from the completed turn. The source record previews the selected example from the shared fixtures. Tests call the real MCP endpoint using `McpToolSource`.

The VPS deployment uses a dedicated Docker container on the existing `web` network, a single Caddy virtual host and an image tagged by Git revision. Pass the public `VITE_TENSORPASS_SITE_KEY` when building the production image. The application adds no new billed service.
