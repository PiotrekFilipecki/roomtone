# Roomtone

Local portfolio demo for the Contra TensorPass brief. React 19 and Vite frontend, SCSS Modules, Node.js and the official MCP TypeScript SDK. English UI. All studios, slots and references are fictional public demo data. There is no account database, booking write, payment or server-side model billing.

The app and `/api/mcp` use the same origin. MCP tools read the same catalog as the React app. AI Connect is the actual chat and delegates inference to the connected visitor. Verify the three tools over HTTP and the SDK integration separately.

Commands `npm run dev`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm start`.

## Design lock · 2026-12-31

Analog recording-studio session sheets. Georgia display and Avenir Next body, warm paper on graphite with a chartreuse signal accent. The studio list is offset from an inline chat well. The availability strip marks usable slots, like tracks on a session log. Layout variance 6/10, motion 1/10, density 5/10. Use flat ruled surfaces, direct labels, and visible keyboard focus.

## Status · 2026-12-31

The full local demo is implemented. Tests call the real MCP endpoint using `McpToolSource`. The browser checks cover viewport widths 360 and 1320, search, session filtering, empty state and keyboard operation. A live answer through a visitor wallet and public deployment remain pending.

The VPS deployment uses a dedicated Docker container on the existing `web` network, a single Caddy virtual host and an image tagged by Git revision. The application adds no new billed service. The TensorPass site key and live wallet test are tracked separately.
