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

- User-facing copy, product categories, and locale-sensitive sorting/search are in Spanish. Preserve the existing Spanish category values (`Alimentación` and `Limpieza`) because they are part of the stored data and UI filters.
- Follow Vue 3 single-file component conventions already used here: `<script setup lang="ts">`, typed `defineProps`/`defineEmits`, and Vuetify for interface controls.
- Keep domain decisions in `src/domain/`, reusable stateful behavior in `src/composables/`, and browser persistence in `src/services/`; components should remain focused on rendering and forwarding events.
- Persisted pantry data is browser-local and versioned by the keys in `pantryStorage.ts`. Preserve validation when changing the item shape or storage format.
- When changing `PantryItem` or the persisted format, review the model in `src/domain/pantry.ts` together with the storage boundary in `src/services/pantryStorage.ts`. Keep validation of loaded data, and preserve data already stored under `despencasa.items.v1` and `despencasa.deletedItems.v1`; if a format change requires it, document or implement a compatible migration rather than discarding existing data.
- The README asks that source files stay at approximately 200 lines where practical; split by responsibility when a source file grows beyond that.
- GitHub Actions deploys the static site to Pages on pushes to `main`. The workflow uses Node.js 22, `npm ci`, and `npm run build`.
