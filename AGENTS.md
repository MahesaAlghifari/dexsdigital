# dexs-studio-website

React 19 + Vite 8 + Tailwind CSS v4 + TypeScript 5.7 + React Router project for DEXS Studio Website.

## Development Server

Run `pnpm dev` to start Vite on `$PORT` (default `8443`). Hot reload reflects changes to source files immediately.

## Project Structure

- `index.html` - Vite HTML shell containing `#root`, metadata, and Google Fonts preconnect/stylesheet
- `public/` - Static public assets (`favicon.png`, `robots.txt`, `_redirects`)
- `package.json` - Project dependencies and Vite build, dev, preview, and format scripts
- `vite.config.ts` - Vite configuration with React, Tailwind CSS v4, and `@` alias for `src`
- `.mise.toml` - Toolchain versions for Node.js and pnpm
- `src/main.tsx` - React entrypoint; imports `src/styles/index.css` and renders `<App />`
- `src/App.tsx` - Root wrapper rendering `RouterProvider`
- `src/router.tsx` - `createBrowserRouter` with lazy-loaded pages and `404` wildcard fallback
- `src/styles/` - Tailwind v4 `@theme` tokens (`tokens.css`), `@layer base` (`base.css`), `@layer components` (`components.css`), and entrypoint (`index.css`)
- `src/types/` - Shared TypeScript domain and API contract types
- `src/data/` - Local structured data adapters (`site.ts`, `projects.ts`, `insights.ts`, `services.ts`, `about.ts`, `contact.ts`)
- `src/services/` - Async service wrappers ready for `VITE_API_BASE_URL` integration
- `src/hooks/` - Custom hooks (`usePageMeta.ts`, `usePrefersReducedMotion.ts`)
- `src/components/` - Modular `layout/`, `ui/`, and `work/` components
- `src/pages/` - Route-level lazy page components

## Dependencies

- Runtime: React 19, React DOM 19, and React Router
- Styling: Tailwind CSS v4 with the `@tailwindcss/vite` plugin
- Build tooling: Vite 8, TypeScript 5.7, and `@vitejs/plugin-react`
- Formatting: oxfmt

## Styling

This project uses **Tailwind CSS v4** through `@tailwindcss/vite` configured in `vite.config.ts`. `src/styles/index.css` imports Tailwind (`@import 'tailwindcss';`) alongside `tokens.css` (`@theme`), `base.css` (`@layer base`), and `components.css` (`@layer components`).

All custom CSS rules MUST live inside `@layer base`, `@layer components`, or `@utility` so utility classes in `@layer utilities` are never overridden by unlayered styles.
