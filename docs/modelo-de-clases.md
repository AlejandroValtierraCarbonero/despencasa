# Modelo de clases y trazabilidad

Este es el catálogo maestro del modelo vigente de Despensa Casa, contrastado con `src/`. Los componentes Vue y composables son módulos tipados, no clases runtime; UML los agrupa con estereotipos para explicar responsabilidades y dependencias. Las fichas de [casos de uso](casos-de-uso.md) muestran vistas parciales de este mismo catálogo: conservan los IDs `[C01]`–`[C13]` y no vuelven a definir sus miembros.

## Diagrama general

Las flechas sólidas representan composición/renderizado o delegación entre módulos; las discontinuas indican uso de tipos o funciones del dominio.

```mermaid
classDiagram
    direction LR
    class C01["C01 · App.vue"]
    class C02["C02 · PantryOverview.vue"]
    class C03["C03 · InventorySection.vue"]
    class C04["C04 · ProductRow.vue"]
    class C05["C05 · EmptyInventory.vue"]
    class C06["C06 · PantryDialogs.vue"]
    class C07["C07 · usePantry"]
    class C08["C08 · usePantryForm"]
    class C09["C09 · usePantryStorage"]
    class C10["C10 · domain/pantry"]
    class C11["C11 · pantryTypes"]
    class C12["C12 · pantryStorage"]
    class C13["C13 · main.ts"]
    C13 --> C01
    C01 --> C02
    C01 --> C03
    C01 --> C06
    C01 --> C07
    C03 --> C04
    C03 --> C05
    C07 --> C08
    C07 --> C09
    C02 ..> C11
    C03 ..> C10
    C03 ..> C11
    C04 ..> C10
    C04 ..> C11
    C05 ..> C11
    C06 ..> C10
    C06 ..> C11
    C07 ..> C10
    C07 ..> C11
    C01 ..> C11
    C08 ..> C10
    C08 ..> C11
    C09 ..> C10
    C09 --> C12
    C12 ..> C10
```

**Definiciones de los nodos:** [C01](#c01) · [C02](#c02) · [C03](#c03) · [C04](#c04) · [C05](#c05) · [C06](#c06) · [C07](#c07) · [C08](#c08) · [C09](#c09) · [C10](#c10) · [C11](#c11) · [C12](#c12) · [C13](#c13).

## Catálogo canónico

Los IDs de esta sección son estables dentro de la documentación. Las fichas enlazadas al final de cada entrada identifican en qué casos participa el módulo. Las firmas muestran nombres y tipos presentes en el código; cuando el código infiere el tipo de retorno se indica `inferred` y no se agrega una anotación que no exista en la implementación.

<a id="c01"></a>
### `[C01]` `src/App.vue` — `<<componente Vue>>`

**Responsabilidad/estado:** composición de la pantalla; instancia `usePantry()` y enlaza su estado/operaciones a componentes hijos. No mantiene estado de inventario independiente.

**Operaciones locales**
- `toggleSummaryFilter(filter: Exclude<CategoryFilter, 'Todo'>): void` (retorno inferido) — activa el filtro recibido o vuelve a `Todo` si ya estaba activo.

**Enlaces de interfaz:** renderiza `[C02]`, `[C03]` y `[C06]`; utiliza `[C07]`.  
**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-02](casos-de-uso.md#cu-02--buscar-y-filtrar-productos), [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-05](casos-de-uso.md#cu-05--ajustar-cantidad), [CU-06](casos-de-uso.md#cu-06--marcar-compra-y-deshacer), [CU-07](casos-de-uso.md#cu-07--eliminar-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c02"></a>
### `[C02]` `src/components/PantryOverview.vue` — `<<componente Vue>>`

**Entradas (props):** `activeFilter: CategoryFilter`, `foodCount: number`, `cleaningCount: number`, `lowStockCount: number`, `totalCount: number`, `formatCount: (count: number) => string`.  
**Eventos emitidos:** `add`, `toggle-filter(filter: SummaryFilter)`, `update:filter(filter: 'Todo')`, donde `SummaryFilter = Exclude<CategoryFilter, 'Todo'>`.  
**Interfaz:** muestra totales de resumen; las tarjetas de categoría/reposición alternan el filtro entre su valor y `Todo`; ofrece el botón «Añadir producto» y el control móvil «Todo».  
**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-02](casos-de-uso.md#cu-02--buscar-y-filtrar-productos), [CU-03](casos-de-uso.md#cu-03--añadir-producto).

<a id="c03"></a>
### `[C03]` `src/components/InventorySection.vue` — `<<componente Vue>>`

**Entradas (props):** `items: PantryItem[]`, `totalCount: number`, `foodCount: number`, `cleaningCount: number`, `lowStockCount: number`, `search: string`, `activeFilter: CategoryFilter`.  
**Estado derivado:** `searchModel` y `filterModel` son `computed` con lectura de props y escritura mediante los eventos de actualización correspondientes.  
**Eventos emitidos:** `add`; `changeQuantity(item: PantryItem, amount: number)`; `delete(item: PantryItem)`; `edit(item: PantryItem)`; `markPurchased(item: PantryItem)`; `update:search(search: string)`; `update:filter(filter: CategoryFilter)`.  
**Interfaz:** presenta búsqueda, las cuatro pestañas, `[C04]` por producto y `[C05]` cuando no hay filas.  
**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-02](casos-de-uso.md#cu-02--buscar-y-filtrar-productos), [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-05](casos-de-uso.md#cu-05--ajustar-cantidad), [CU-06](casos-de-uso.md#cu-06--marcar-compra-y-deshacer), [CU-07](casos-de-uso.md#cu-07--eliminar-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c04"></a>
### `[C04]` `src/components/ProductRow.vue` — `<<componente Vue>>`

**Entradas (props):** `item: PantryItem`, `activeFilter: CategoryFilter`.  
**Eventos emitidos:** `changeQuantity(item: PantryItem, amount: number)`, `delete(item: PantryItem)`, `edit(item: PantryItem)`, `markPurchased(item: PantryItem)`.  
**Comportamiento de vista:** muestra stock y estado calculado con `needsRestocking`; en `Por reponer` presenta `quantityToRestock` con rótulo «Cantidad a comprar», botón de compra y edición. En otros filtros presenta edición, eliminación y controles de cantidad `-1`/`1`.  
**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-02](casos-de-uso.md#cu-02--buscar-y-filtrar-productos), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-05](casos-de-uso.md#cu-05--ajustar-cantidad), [CU-06](casos-de-uso.md#cu-06--marcar-compra-y-deshacer), [CU-07](casos-de-uso.md#cu-07--eliminar-producto).

<a id="c05"></a>
### `[C05]` `src/components/EmptyInventory.vue` — `<<componente Vue>>`

**Entradas (props):** `search: string`, `activeFilter: CategoryFilter`.  
**Eventos emitidos:** `add`.  
**Comportamiento de vista:** mensaje de búsqueda sin resultados si hay texto; mensaje específico si el filtro `Por reponer` está vacío; en otro caso mensaje general. El botón para añadir aparece solo sin búsqueda y fuera del filtro `Por reponer`.  
**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-02](casos-de-uso.md#cu-02--buscar-y-filtrar-productos), [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c06"></a>
### `[C06]` `src/components/PantryDialogs.vue` — `<<componente Vue>>`

**Entradas (props):** `dialogOpen: boolean`, `deleteDialogOpen: boolean`, `editingItemId: string | null`, `itemToDelete: PantryItem | null`, `deletedItemSuggestions: PantryItem[]`, `form: ItemForm`, `requiredRule: (value: unknown) => true | string`, `nonNegativeRule: (value: unknown) => true | string`.  
**Estado local:** `formRef: Ref<{ validate: () => Promise<{ valid: boolean }> } | null>` referencia el formulario; `dialogModel` y `deleteDialogModel` son modelos computados para actualizar las props mediante eventos.
**Eventos emitidos:** `update:dialogOpen(open: boolean)`, `update:deleteDialogOpen(open: boolean)`, `nameInput(value: unknown)`, `save`, `cancelDelete`, `confirmDelete`.  
**Operación local:** `async submitForm(): Promise<void>` (retorno inferido por `async`) — ejecuta `formRef.value?.validate()` y emite `save` solo si el resultado existe y es válido.
**Casos:** [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-07](casos-de-uso.md#cu-07--eliminar-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c07"></a>
### `[C07]` `src/composables/usePantry.ts` — `<<composable>>`

**Estado expuesto:** `items: Ref<PantryItem[]>`, `deletedItems: Ref<PantryItem[]>` (estado interno), `search: Ref<string>`, `activeFilter: Ref<CategoryFilter>`, `deleteDialogOpen: Ref<boolean>`, `itemToDelete: Ref<PantryItem | null>`, `snackbar: SnackbarState`. `SnackbarState` tiene `open: boolean`, `text: string`, `color: string`, `undo: (() => void) | null`.

**Valores computados expuestos:** `foodCount: ComputedRef<number>`, `cleaningCount: ComputedRef<number>`, `lowStockCount: ComputedRef<number>`, `filteredItems: ComputedRef<PantryItem[]>` (tipos inferidos). Los tres conteos se derivan de `items`; `filteredItems` aplica filtro, búsqueda y ordenación.

**Operaciones expuestas**
- `usePantry()` — sin parámetros; retorna el objeto de API descrito aquí y la API de `[C08]` (tipo de objeto inferido).
- `formatCount(count: number): string` (retorno inferido).
- `undoLastAction(): void` (retorno inferido) — ejecuta la función de deshacer guardada si existe y cierra el aviso.
- `changeQuantity(item: PantryItem, amount: number): void` (retorno inferido) — ajusta cantidad con piso cero.
- `markPurchased(item: PantryItem): void` (retorno inferido) — suma `quantityToRestock(item)` y crea el aviso con acción de restaurar cantidad previa.
- `openDeleteDialog(item: PantryItem): void` (retorno inferido) — guarda selección y abre confirmación.
- `cancelDelete(): void` (retorno inferido) — cierra y limpia la selección de eliminación.
- `confirmDelete(): void` (retorno inferido) — deduplica el historial por nombre sin distinguir mayúsculas, copia el eliminado, retira del inventario por ID y muestra aviso.

**Operaciones internas**
- `showMessage(text: string, color?: string): void`, `showUndoMessage(text: string, undo: () => void): void` (retornos inferidos) — actualizan `snackbar`.

El composable usa `[C08]` para el formulario, `[C09]` para persistencia y `[C10]` para reglas de reposición y tipos de producto.  
**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-02](casos-de-uso.md#cu-02--buscar-y-filtrar-productos), [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-05](casos-de-uso.md#cu-05--ajustar-cantidad), [CU-06](casos-de-uso.md#cu-06--marcar-compra-y-deshacer), [CU-07](casos-de-uso.md#cu-07--eliminar-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c08"></a>
### `[C08]` `src/composables/usePantryForm.ts` — `<<composable>>`

**Estado expuesto:** `dialogOpen: Ref<boolean>`, `editingItemId: Ref<string | null>`, `form: ItemForm`.  
**Valor computado:** `deletedItemSuggestions: ComputedRef<PantryItem[]>` (tipo inferido), sugerencias del historial por coincidencia parcial en el nombre, orden `localeCompare(..., 'es')`, máximo ocho elementos.  
**Valores iniciales de `form`:** `name: ''`, `category: 'Alimentación'`, `quantity: 1`, `unit: 'unidades'`, `minimum: 1`.  
**Operaciones expuestas**
- `openDialog(): void` (retorno inferido) — reinicia los campos con sus valores iniciales y abre formulario de alta.
- `openEditDialog(item: PantryItem): void` (retorno inferido) — establece el ID a editar, precarga los campos y abre el formulario.
- `handleNameInput(value: unknown): void` (retorno inferido) — acepta una sugerencia de producto o texto; para nombre exacto de historial completa categoría, unidad y mínimo.
- `saveItem(): void` (retorno inferido) — valida valores no nulos, recorta nombre, comprueba duplicado por categoría y nombre minúsculo locale `es` excluyendo el ID propio, luego actualiza o añade producto. El alta usa `crypto.randomUUID()`; unidad vacía pasa a `unidades`.

**Operación interna:** `initialForm(): ItemForm` — fábrica de los valores iniciales del formulario.
**Reglas expuestas al formulario:** `requiredRule(value: unknown): true | string` y `nonNegativeRule(value: unknown): true | string`. La primera exige texto con contenido tras `trim`; la segunda exige número entero no negativo.  
**Firma de composición:** `usePantryForm(items: { value: PantryItem[] }, deletedItems: { value: PantryItem[] }, showMessage: (text: string, color?: string) => void)` (retorno de objeto inferido). Recibe las colecciones reactivas y la función de aviso; usa `[C10]` y `[C11]`.  
**Casos:** [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c09"></a>
### `[C09]` `src/composables/usePantryStorage.ts` — `<<composable>>`

**Entrada:** `usePantryStorage(items: Ref<PantryItem[]>, deletedItems: Ref<PantryItem[]>, showMessage: (text: string, color?: string) => void)`; retorno sin valor explícito.  
**Estado de control interno:** `storageReady` y `deletedStorageReady` evitan escribir las colecciones antes de su carga.  
**Operaciones internas:** `loadItems()`, `loadDeletedItems()`.  
**Comportamiento:** carga ambas colecciones en `onMounted`; observa profundamente cada una y persiste cambios mediante `[C12]`. Captura errores de lectura/escritura y los comunica por `showMessage`.  
**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-05](casos-de-uso.md#cu-05--ajustar-cantidad), [CU-06](casos-de-uso.md#cu-06--marcar-compra-y-deshacer), [CU-07](casos-de-uso.md#cu-07--eliminar-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c10"></a>
### `[C10]` `src/domain/pantry.ts` — `<<módulo de dominio y tipos>>`

**Tipos y datos**
- `categories = ['Alimentación', 'Limpieza'] as const`.
- `Category = (typeof categories)[number]`.
- `PantryItem`: `id: string`, `name: string`, `category: Category`, `quantity: number`, `unit: string`, `minimum: number`.

**Funciones**
- `needsRestocking(item: PantryItem): boolean` (retorno inferido); evalúa `item.quantity <= item.minimum`.
- `quantityToRestock(item: PantryItem): number` (retorno inferido); evalúa `Math.max(1, item.minimum + 1 - item.quantity)`.

**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-02](casos-de-uso.md#cu-02--buscar-y-filtrar-productos), [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-05](casos-de-uso.md#cu-05--ajustar-cantidad), [CU-06](casos-de-uso.md#cu-06--marcar-compra-y-deshacer), [CU-07](casos-de-uso.md#cu-07--eliminar-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c11"></a>
### `[C11]` `src/composables/pantryTypes.ts` — `<<módulo de tipos>>`

- `CategoryFilter = 'Todo' | 'Por reponer' | Category`.
- `ItemForm`: `name: string`, `category: Category`, `quantity: number | null`, `unit: string`, `minimum: number | null`.

Este módulo importa `Category` de `[C10]`.  
**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-02](casos-de-uso.md#cu-02--buscar-y-filtrar-productos), [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-05](casos-de-uso.md#cu-05--ajustar-cantidad), [CU-06](casos-de-uso.md#cu-06--marcar-compra-y-deshacer), [CU-07](casos-de-uso.md#cu-07--eliminar-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c12"></a>
### `[C12]` `src/services/pantryStorage.ts` — `<<servicio de persistencia>>`

**Claves:** `storageKey = 'despencasa.items.v1'`; `deletedStorageKey = 'despencasa.deletedItems.v1'`. El inventario y el historial están separados.

**Funciones exportadas**
- `loadPantryItems(storage: Storage): PantryItem[]`.
- `loadDeletedPantryItems(storage: Storage): PantryItem[]`.
- `savePantryItems(storage: Storage, items: PantryItem[]): void` (retorno inferido).
- `saveDeletedPantryItems(storage: Storage, items: PantryItem[]): void` (retorno inferido).

**Funciones internas**
- `loadItems(storage: Storage, key: string, invalidDataMessage: string): PantryItem[]` — analiza JSON, valida array y cada elemento, y falla con mensaje si el formato no es válido.
- `isPantryItem(value: unknown): value is PantryItem` — verifica ID/nombre/unidad string, categoría válida y cantidad/mínimo enteros no negativos.

Los adaptadores reciben `Storage`; `[C09]` los invoca con `localStorage`.  
**Casos:** [CU-01](casos-de-uso.md#cu-01--consultar-resumen-e-inventario), [CU-03](casos-de-uso.md#cu-03--añadir-producto), [CU-04](casos-de-uso.md#cu-04--editar-producto), [CU-05](casos-de-uso.md#cu-05--ajustar-cantidad), [CU-06](casos-de-uso.md#cu-06--marcar-compra-y-deshacer), [CU-07](casos-de-uso.md#cu-07--eliminar-producto), [CU-08](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir).

<a id="c13"></a>
### `[C13]` `src/main.ts` — `<<punto de entrada>>`

**Operación de arranque:** crea la instancia Vuetify y monta `App` en `#app` mediante `createApp(App).use(vuetify).mount('#app')`. Configura iconos MDI y tema.  
**Relación:** arranca `[C01]`. La inicialización no añade comportamiento de negocio a los casos de uso.

## Matriz de trazabilidad bidireccional

La columna de UI enlaza cada caso con su ficha y concreta el control/evento visible. Las operaciones y atributos remiten al único catálogo anterior; el enlace del ID lleva a la descripción del flujo. A la inversa, cada entrada del catálogo lista sus casos relacionados.

| Caso ↔ objetivo | Componentes/módulos y miembros canónicos | Flujo UI y persistencia |
|---|---|---|
| [CU-01 — Consultar resumen e inventario](casos-de-uso.md#cu-01--consultar-resumen-e-inventario) | `[C01]`; `[C02]` `totalCount`, `foodCount`, `cleaningCount`, `lowStockCount`; `[C03]` `items`, `activeFilter`; `[C04]` `item.quantity`, `item.unit`, estado/reposición; `[C05]`; `[C07]` contadores y `filteredItems`; `[C09]` carga; `[C10]` `PantryItem`, `needsRestocking`, `quantityToRestock`; `[C12]` loaders y claves. | Inicio/carga → tarjetas de resumen → filas o estado vacío. Lectura desde `localStorage`; sin sincronización/cuenta. |
| [CU-02 — Buscar y filtrar productos](casos-de-uso.md#cu-02--buscar-y-filtrar-productos) | `[C01]` `toggleSummaryFilter`; `[C02]` eventos de tarjeta; `[C03]` `search`, `activeFilter`, `searchModel`, `filterModel`; `[C05]` `search`, `activeFilter`; `[C07]` `search`, `activeFilter`, `filteredItems`; `[C10]` `needsRestocking`; `[C11]` `CategoryFilter`. | Campo de búsqueda + tarjetas/pestañas → filtro y búsqueda combinados → filas ordenadas/estado vacío. No cambia persistencia. |
| [CU-03 — Añadir producto](casos-de-uso.md#cu-03--añadir-producto) | `[C01]`; `[C03]` y `[C05]` evento `add`; `[C06]` `form.name`, `form.category`, `form.quantity`, `form.unit`, `form.minimum`, reglas y evento `save`; `[C07]`; `[C08]` `form`, `openDialog`, `requiredRule`, `nonNegativeRule`, `saveItem`; `[C09]`; `[C10]` `PantryItem`; `[C11]` `ItemForm`; `[C12]` `savePantryItems`. | «Añadir producto» → validar formulario → confirmar o mostrar duplicado → nueva fila. Se persiste en `despencasa.items.v1`. |
| [CU-04 — Editar producto](casos-de-uso.md#cu-04--editar-producto) | `[C04]` evento `edit`; `[C06]` campos `form.name`, `form.category`, `form.quantity`, `form.unit`, `form.minimum`; `[C07]`; `[C08]` `openEditDialog`, `saveItem`, `editingItemId`; `[C09]`; `[C10]` `PantryItem.id`; `[C11]` `ItemForm`; `[C12]`. | Lápiz → campos precargados → guardar o cancelar. Conserva ID; guardado automático en clave de inventario. |
| [CU-05 — Ajustar cantidad](casos-de-uso.md#cu-05--ajustar-cantidad) | `[C04]` prop `item` y evento `changeQuantity(item, amount)`; `[C03]` propagación; `[C01]`; `[C07]` `changeQuantity`; `[C10]` `PantryItem.quantity`; `[C09]`; `[C12]` `savePantryItems`. | `+`/`−` fuera de `Por reponer` → ajustar con piso cero → recalcular estado y guardar inventario. |
| [CU-06 — Marcar compra y deshacer](casos-de-uso.md#cu-06--marcar-compra-y-deshacer) | `[C04]` `markPurchased` y `quantityToRestock`; `[C01]` `snackbar` y `undoLastAction`; `[C07]` `markPurchased`, `undoLastAction`, `snackbar`; `[C09]`; `[C10]` `PantryItem.quantity`, `needsRestocking`, `quantityToRestock`; `[C12]`. | Acción de compra en fila por reponer → sumar lo necesario → aviso reversible por 3500 ms → salida de la lista al superar mínimo. El inventario se guarda localmente. |
| [CU-07 — Eliminar producto](casos-de-uso.md#cu-07--eliminar-producto) | `[C04]` evento `delete`; `[C06]` confirmación; `[C01]`; `[C07]` `itemToDelete`, `items`, `deletedItems`, `openDeleteDialog`, `cancelDelete`, `confirmDelete`; `[C09]`; `[C12]` claves y guardado separado. | Papelera fuera de `Por reponer` → modal → cancelar sin cambio o confirmar por ID, copiar/deduplicar historial por nombre y retirar activo. |
| [CU-08 — Reutilizar datos de un eliminado al añadir](casos-de-uso.md#cu-08--reutilizar-datos-de-un-eliminado-al-añadir) | `[C06]` `deletedItemSuggestions` y evento `nameInput`; `[C07]` estado `deletedItems`; `[C08]` `deletedItemSuggestions`, `form.name`, `form.category`, `form.unit`, `form.minimum`, `handleNameInput`, `saveItem`; `[C09]`; `[C10]` `PantryItem`; `[C11]` `ItemForm`; `[C12]` loaders de inventario e historial. | Escribir/elegir sugerencia → rellenar campos seleccionados salvo cantidad/ID → validar alta nueva. El historial se lee de `despencasa.deletedItems.v1`; alta nueva se guarda en `despencasa.items.v1`. |

## Convenciones y alcance

- Los ocho IDs de casos y sus objetivos se definen en el catálogo general de [casos de uso](casos-de-uso.md#catalogo-y-diagrama-general); las fichas no añaden otros.
- `[C01]`–`[C13]` son referencias documentales, no nombres de clases TypeScript.
- Las firmas documentan funciones existentes. Los eventos Vue se distinguen de funciones de dominio/composable y no se presentan como llamadas directas al almacenamiento.
- El modelo cubre módulos que participan en consulta y gestión del inventario, formularios, historial y persistencia. No modela CSS ni detalles internos de Vuetify como clases de negocio.
