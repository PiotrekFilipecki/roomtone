# Roomtone

Local portfolio demo for the Contra TensorPass brief. React 19 and Vite frontend, SCSS Modules, Node.js and the official MCP TypeScript SDK. English UI. All studios, slots and references are fictional public demo data. There is no account database, booking write, payment or server-side model billing.

The app and `/api/mcp` use the same origin. MCP tools read the same catalog as the React app. AI Connect offers free guest answers when built with the public TensorPass site key. Visitors can also connect their own AI account. Verify the three tools over HTTP and the SDK integration separately.

Commands `npm run dev`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm start`.

## Design lock · 2026-12-31

Recording-session photography and a working studio index. Zawieja and One Take inform the image crops and charcoal stage. Telepathic Instruments informs the relationship between scene color and controls. Epidemic Sound informs the searchable rows with thumbnails and rates. Use Instrument Sans throughout with Menlo for figures, locally bundled font files and OFL license. Ember orange marks actions on charcoal and ink-blue surfaces. Keep the guest chat beside the catalog on desktop and directly reachable from the header on narrow screens. Layout variance 7/10, motion 1/10, density 6/10.

## Status · 2026-12-31

The public demo is deployed. Live answers using the booking MCP tool were verified through AI Wallet and in a guest browser without AI Wallet. The chat header describes guest access in builds with a site key. Tests call the real MCP endpoint using `McpToolSource`.

The VPS deployment uses a dedicated Docker container on the existing `web` network, a single Caddy virtual host and an image tagged by Git revision. Pass the public `VITE_TENSORPASS_SITE_KEY` when building the production image. The application adds no new billed service.
