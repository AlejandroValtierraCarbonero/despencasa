# Copilot instructions

## Build and run

- `npm install` installs dependencies.
- `npm run dev` starts the Vite development server.
- `npm run build` runs `vue-tsc -b` and then creates the production site with Vite.
- `npm run preview` serves the production build locally.

There are currently no test or lint scripts or test runner configured in `package.json`, so there is no single-test command.

## Architecture

- `src/App.vue` assembles the overview, inventory, and dialogs and connects their events to `usePantry`.
- `src/components/` contains Vue presentation components. They receive typed props and communicate changes through typed emitted events; shared pantry state and actions belong in composables, not in these components.
- `src/composables/usePantry.ts` coordinates inventory state, filtering, counts, notifications, and item actions. `usePantryForm.ts` owns add/edit form behavior, and `usePantryStorage.ts` loads and watches persisted state.
- `src/domain/pantry.ts` defines the pantry item and category types and pure stock/replenishment rules. Keep domain rules independent of Vue and browser storage.
- `src/services/pantryStorage.ts` is the local-storage boundary. It owns storage keys, serialization, and validation of loaded data.
- `src/style.css` imports the area-specific styles in `src/styles/`; keep styles grouped by the UI area they affect.
- `src/main.ts` configures Vuetify, the app theme, and Material Design icons. `vite.config.ts` sets the `/despencasa/` base path used by the GitHub Pages deployment.

## Repository conventions

- User-facing copy, product categories, and locale-sensitive sorting/search are in Spanish. Preserve the exact category values `Alimentación` and `Limpieza`: they are persisted data and used by UI filters, so changing them would break compatibility with stored items and filtering.
- For localized text, keep case-insensitive searches and comparisons Spanish-locale-aware with `toLocaleLowerCase('es')`, and sort names with `localeCompare(..., 'es')`, following the existing patterns in `usePantry.ts` and `usePantryForm.ts`. Apply these locale-specific operations to localized text, not indiscriminately to non-text values or unrelated logic.
- Follow Vue 3 single-file component conventions already used here: `<script setup lang="ts">`, typed `defineProps`/`defineEmits`, and Vuetify for interface controls.
- Keep domain decisions in `src/domain/`, reusable stateful behavior in `src/composables/`, and browser persistence in `src/services/`; components should remain focused on rendering and forwarding events.
- Persisted pantry data is browser-local and versioned by the keys in `pantryStorage.ts`. Preserve validation when changing the item shape or storage format.
- The README asks that source files stay at approximately 200 lines where practical; split by responsibility when a source file grows beyond that.
- GitHub Actions deploys the static site to Pages on pushes to `main`. The workflow uses Node.js 22, `npm ci`, and `npm run build`.
