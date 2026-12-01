# TritiKBdb Frontend (`tritikdb`)

Host-Pathogen Interaction Database for understanding Karnal Bunt (*Tilletia indica*) disease infection mechanisms in Wheat (*Triticum aestivum* and *Triticum turgidum*).

Built with **Next.js (App Router)**, **React 19**, **Bootstrap 5**, **Sass**, and **Cytoscape (`cytoscape-fcose`)**.

## Scripts

- `npm run dev` — Start development server on port `3710` (`http://localhost:3710/tritikbdb`)
- `npm run build` — Build production Next.js bundle
- `npm start` — Start production server on port `3710`
- `npm run update` — Pull latest changes, install dependencies, rebuild, and restart PM2 (`tritikdb`)

## Configuration

All routes are served under `basePath: '/tritikbdb'`. Backend API requests default to same-origin `/tritikbdb/wheatbackend/api/*`, proxied server-side to `WHEATBACKEND_INTERNAL_URL` (default `http://127.0.0.1:3715`, with fallback to `https://bioinfo.usu.edu/wheatbackend`). See `.env.example` for optional environment overrides.
