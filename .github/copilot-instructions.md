# Copilot instructions

## Build and run

- `npm install` installs dependencies.
- `npm run dev` starts the Vite development server.
- `npm run build` runs `vue-tsc -b` and then creates the production site with Vite.
- `npm run preview` serves the production build locally.

There are currently no test or lint scripts or test runner configured in `package.json`, so there is no single-test command.

## Architecture

- `src/App.vue` is the composition layer: it assembles the overview, inventory, and dialogs and connects their events to reusable actions from `src/composables/`.
- `src/components/` contains presentation-only Vue components. They receive typed props and communicate changes through typed emitted events; keep shared state, domain rules, and persistence out of components.
- `src/composables/` owns reusable reactive state and application coordination. `usePantry.ts` coordinates inventory state, filtering, counts, notifications, and item actions; `usePantryForm.ts` owns add/edit form behavior; `usePantryStorage.ts` connects reactive state to persistence.
- `src/domain/pantry.ts` defines pantry types and pure inventory rules, such as stock and replenishment calculations. Keep these rules independent of Vue and browser storage.
- `src/services/pantryStorage.ts` owns browser-storage operations: storage keys, reading and writing serialized data, and validating loaded data.
- `src/style.css` imports the area-specific styles in `src/styles/`; keep styles grouped by the UI area they affect.
- `src/main.ts` configures Vuetify, the app theme, and Material Design icons. `vite.config.ts` sets the `/despencasa/` base path used by the GitHub Pages deployment.

## Repository conventions

- User-facing copy, product categories, and locale-sensitive sorting/search are in Spanish. Preserve the existing Spanish category values (`Alimentación` and `Limpieza`) because they are part of the stored data and UI filters.
- Follow Vue 3 single-file component conventions already used here: `<script setup lang="ts">`, typed `defineProps`/`defineEmits`, and Vuetify for interface controls.
- Persisted pantry data is browser-local and versioned by the keys in `pantryStorage.ts`. Preserve validation when changing the item shape or storage format.
- The README asks that source files stay at approximately 200 lines where practical; split by responsibility when a source file grows beyond that.
- GitHub Actions deploys the static site to Pages on pushes to `main`. The workflow uses Node.js 22, `npm ci`, and `npm run build`.
