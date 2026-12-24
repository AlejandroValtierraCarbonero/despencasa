  # Casos de uso

Este documento describe los ocho casos de uso aprobados para la aplicación Despensa Casa. Los diagramas de clases de cada ficha son vistas parciales del modelo maestro: muestran únicamente sus identificadores canónicos y relaciones relevantes, sin repetir atributos ni firmas. Consulta el [catálogo y diagrama maestro de clases](modelo-de-clases.md) para sus definiciones.

## Catálogo y diagrama general

El único actor de negocio representado es la **persona usuaria**. La carga y persistencia local son soporte transversal de los casos, no actores ni casos de uso adicionales.

| ID | Objetivo |
|---|---|
| CU-01 | Consultar resumen e inventario |
| CU-02 | Buscar y filtrar productos |
| CU-03 | Añadir producto |
| CU-04 | Editar producto |
| CU-05 | Ajustar cantidad |
| CU-06 | Marcar compra y deshacer |
| CU-07 | Eliminar producto |
| CU-08 | Reutilizar datos de un eliminado al añadir |

```mermaid
flowchart LR
    U([Persona usuaria])
    CU01([CU-01<br/>Consultar resumen e inventario])
    CU02([CU-02<br/>Buscar y filtrar productos])
    CU03([CU-03<br/>Añadir producto])
    CU04([CU-04<br/>Editar producto])
    CU05([CU-05<br/>Ajustar cantidad])
    CU06([CU-06<br/>Marcar compra y deshacer])
    CU07([CU-07<br/>Eliminar producto])
    CU08([CU-08<br/>Reutilizar datos de un eliminado al añadir])
    U --- CU01
    U --- CU02
    U --- CU03
    U --- CU04
    U --- CU05
    U --- CU06
    U --- CU07
    U --- CU08
```

### Soporte común de datos

Al montar la aplicación se carga el inventario desde `despencasa.items.v1` y el historial de eliminados desde `despencasa.deletedItems.v1` en `localStorage`. Los cambios de ambas colecciones se guardan automáticamente después de la carga. Los datos se mantienen en el navegador de ese dispositivo: no hay cuenta ni sincronización remota. La lectura valida la estructura de los elementos y muestra un aviso si los datos no tienen formato válido; los errores de escritura también se notifican.

## CU-01 — Consultar resumen e inventario

**Objetivo:** conocer los totales y revisar los productos guardados.  
**Actor:** persona usuaria.  
**Disparador:** abre o vuelve a la pantalla de la despensa.

**Flujo principal**
1. La aplicación carga el inventario y muestra el resumen y las filas de productos.
2. El resumen cuenta el total y los productos de `Alimentación`, `Limpieza` y `Por reponer`. Los tres conteos por categoría/reposición se calculan sobre el inventario completo, no sobre la lista visible filtrada.
3. La lista muestra cada nombre, categoría, cantidad y unidad; cada fila señala `Por reponer` cuando `quantity <= minimum`, y `En despensa` en caso contrario.
4. En la vista general se muestra el stock actual. En el filtro `Por reponer`, se muestra `Cantidad a comprar`, calculada como `max(1, minimum + 1 - quantity)`.

**Alternativas y excepciones**
- Si el inventario está vacío, se presenta el estado inicial con invitación a añadir el primer producto.
- Si no hay productos por reponer, se informa que todos están por encima del mínimo; ese estado no ofrece el botón para añadir.
- Si falla la lectura o los datos guardados no son válidos, el inventario afectado queda vacío y aparece un aviso.

**Reglas:** categorías válidas `Alimentación` y `Limpieza`; filtros disponibles `Todo`, `Alimentación`, `Limpieza` y `Por reponer`; reposición si y solo si `quantity <= minimum`.  
**Resultado y persistencia:** consulta sin modificación. Inventario e historial se leen desde las claves versionadas locales descritas en [Soporte común de datos](#soporte-comun-de-datos). No existe cuenta ni sincronización.

**Vista de clases:** vista parcial del [catálogo maestro](modelo-de-clases.md#catalogo-canonico); definiciones compartidas, sin repetir miembros.

```mermaid
classDiagram
    class C01["C01 · App.vue"]
    class C02["C02 · PantryOverview.vue"]
    class C03["C03 · InventorySection.vue"]
    class C04["C04 · ProductRow.vue"]
    class C05["C05 · EmptyInventory.vue"]
    class C07["C07 · usePantry"]
    class C09["C09 · usePantryStorage"]
    class C10["C10 · domain/pantry"]
    class C11["C11 · pantryTypes"]
    class C12["C12 · pantryStorage"]
    C01 --> C02
    C01 --> C03
    C01 --> C07
    C01 ..> C11
    C03 --> C04
    C03 --> C05
    C03 ..> C10
    C04 ..> C10
    C07 --> C09
    C07 --> C10
    C09 --> C12
    C11 ..> C10
```

**Definiciones de los nodos:** [C01](modelo-de-clases.md#c01) · [C02](modelo-de-clases.md#c02) · [C03](modelo-de-clases.md#c03) · [C04](modelo-de-clases.md#c04) · [C05](modelo-de-clases.md#c05) · [C07](modelo-de-clases.md#c07) · [C09](modelo-de-clases.md#c09) · [C10](modelo-de-clases.md#c10) · [C11](modelo-de-clases.md#c11) · [C12](modelo-de-clases.md#c12).

## CU-02 — Buscar y filtrar productos

**Objetivo:** localizar productos mediante búsqueda y filtros combinables.  
**Actor:** persona usuaria.  
**Disparador:** escribe en el campo de búsqueda, elige una pestaña o activa una tarjeta del resumen.

**Flujo principal**
1. La persona usuaria puede introducir texto y seleccionar uno de los filtros `Todo`, `Alimentación`, `Limpieza` o `Por reponer`. La búsqueda y el filtro se aplican conjuntamente.
2. La búsqueda recorta los espacios exteriores, convierte a minúsculas con locale `es` y busca subcadenas únicamente en el nombre. No elimina ni normaliza tildes.
3. Las coincidencias se ordenan por nombre con `localeCompare` en locale `es`.
4. Las tarjetas del resumen permiten activar `Alimentación`, `Limpieza` o `Por reponer`; volver a pulsar la tarjeta activa devuelve a `Todo`. También hay pestañas para los cuatro filtros y un control `Todo` en la cabecera móvil.

**Alternativas y excepciones**
- Sin coincidencias de búsqueda, aparece «No encontramos ese producto» y la indicación para probar otro nombre o cambiar de categoría.
- Sin búsqueda y con filtro `Por reponer` vacío, aparece «No tienes productos por reponer».
- Sin búsqueda y sin elementos en cualquier otro filtro, aparece el estado general «Tu despensa está lista para empezar» y el botón «Añadir primer producto»; el texto de apoyo invita a añadir alimentos y productos de limpieza.
- Los contadores de resumen y pestañas representan el inventario completo, no cambian según el filtro ni la búsqueda.

**Reglas:** se intersectan filtro y búsqueda; coincidencia parcial sensible a tildes, no a mayúsculas; comparación y ordenación con locale `es`.  
**Resultado y persistencia:** cambia solo la vista, no los datos persistidos.

**Vista de clases:** vista parcial del [catálogo maestro](modelo-de-clases.md#catalogo-canonico); definiciones compartidas, sin repetir miembros.

```mermaid
classDiagram
    class C01["C01 · App.vue"]
    class C02["C02 · PantryOverview.vue"]
    class C03["C03 · InventorySection.vue"]
    class C04["C04 · ProductRow.vue"]
    class C05["C05 · EmptyInventory.vue"]
    class C07["C07 · usePantry"]
    class C10["C10 · domain/pantry"]
    class C11["C11 · pantryTypes"]
    C01 --> C02
    C01 --> C03
    C01 --> C07
    C03 --> C04
    C03 --> C05
    C02 ..> C11
    C03 ..> C11
    C01 ..> C11
    C04 ..> C10
    C04 ..> C11
    C07 ..> C10
    C07 ..> C11
```

**Definiciones de los nodos:** [C01](modelo-de-clases.md#c01) · [C02](modelo-de-clases.md#c02) · [C03](modelo-de-clases.md#c03) · [C04](modelo-de-clases.md#c04) · [C05](modelo-de-clases.md#c05) · [C07](modelo-de-clases.md#c07) · [C10](modelo-de-clases.md#c10) · [C11](modelo-de-clases.md#c11).

## CU-03 — Añadir producto

**Objetivo:** incorporar un producto al inventario.  
**Actor:** persona usuaria.  
**Disparador:** activa «Añadir producto» desde la cabecera, la sección de inventario o el estado vacío disponible.

**Flujo principal**
1. Se abre un formulario nuevo con nombre vacío, categoría `Alimentación`, cantidad `1`, unidad `unidades` y mínimo `1`.
2. La persona usuaria introduce nombre, categoría, cantidad, unidad y mínimo. Las únicas categorías son `Alimentación` y `Limpieza`.
3. El formulario exige un nombre no vacío tras recortar espacios. Cantidad y mínimo deben ser enteros mayores o iguales a cero. La unidad puede quedar vacía.
4. Al guardar, el nombre se recorta y una unidad vacía se convierte en `unidades`. Se comprueba que no exista otro producto de la misma categoría cuyo nombre coincida tras convertirlo a minúsculas con locale `es`.
5. Si es válido, se crea un identificador con `crypto.randomUUID()`, se añade el elemento, se cierra el diálogo y aparece «Producto añadido a la despensa.».

**Alternativas y excepciones**
- La validación del formulario impide enviar valores que no cumplan las reglas; si cantidad o mínimo son `null`, `saveItem` no continúa.
- Si ya existe un producto con nombre equivalente en la misma categoría, se muestra un aviso de error y se conserva el formulario abierto.
- Los productos de igual nombre en categorías distintas no se consideran duplicados.

**Reglas:** no se reutiliza el ID de otro elemento; el alta genera UUID. La lista de sugerencias de eliminados puede ofrecer coincidencias parciales por nombre, ordenadas con locale `es` y limitadas a ocho; la selección/reutilización se detalla en CU-08.  
**Resultado y persistencia:** el producto se incorpora al inventario local y el guardado automático actualiza `despencasa.items.v1`.

**Vista de clases:** vista parcial del [catálogo maestro](modelo-de-clases.md#catalogo-canonico); definiciones compartidas, sin repetir miembros.

```mermaid
classDiagram
    class C01["C01 · App.vue"]
    class C03["C03 · InventorySection.vue"]
    class C05["C05 · EmptyInventory.vue"]
    class C06["C06 · PantryDialogs.vue"]
    class C07["C07 · usePantry"]
    class C08["C08 · usePantryForm"]
    class C09["C09 · usePantryStorage"]
    class C10["C10 · domain/pantry"]
    class C11["C11 · pantryTypes"]
    class C12["C12 · pantryStorage"]
    C01 --> C03
    C01 --> C06
    C01 --> C07
    C03 --> C05
    C07 --> C08
    C07 --> C09
    C08 ..> C10
    C08 ..> C11
    C09 --> C12
    C12 ..> C10
```

**Definiciones de los nodos:** [C01](modelo-de-clases.md#c01) · [C03](modelo-de-clases.md#c03) · [C05](modelo-de-clases.md#c05) · [C06](modelo-de-clases.md#c06) · [C07](modelo-de-clases.md#c07) · [C08](modelo-de-clases.md#c08) · [C09](modelo-de-clases.md#c09) · [C10](modelo-de-clases.md#c10) · [C11](modelo-de-clases.md#c11) · [C12](modelo-de-clases.md#c12).

## CU-04 — Editar producto

**Objetivo:** modificar los datos de un producto existente.  
**Actor:** persona usuaria.  
**Disparador:** pulsa el botón de lápiz de la fila.

**Flujo principal**
1. Se abre el formulario con los cinco campos precargados: nombre, categoría, cantidad, unidad y mínimo.
2. La persona usuaria edita los campos y guarda. Aplican las mismas reglas de nombre obligatorio con recorte, entero no negativo para cantidad/mínimo, categorías exactas y valor de unidad vacío reemplazado por `unidades`.
3. La comprobación de duplicados usa categoría y nombre normalizado, pero excluye el elemento editado mediante su propio ID.
4. Si la validación es satisfactoria, se actualizan los campos del mismo elemento, se conserva su ID, se cierra el diálogo y se muestra «Producto actualizado.».

**Alternativas y excepciones**
- Cancelar o cerrar el diálogo no llama a guardar: no se aplican cambios.
- Si otro producto activo tiene el mismo nombre normalizado en la misma categoría, se muestra error; el formulario permanece abierto.
- El lápiz también está disponible para filas mostradas con el filtro `Por reponer`.

**Reglas:** mismo conjunto de validaciones y comparación que CU-03; durante edición se excluye el ID actual.  
**Resultado y persistencia:** la modificación de la colección se guarda automáticamente en `despencasa.items.v1`.

**Vista de clases:** vista parcial del [catálogo maestro](modelo-de-clases.md#catalogo-canonico); definiciones compartidas, sin repetir miembros.

```mermaid
classDiagram
    class C01["C01 · App.vue"]
    class C03["C03 · InventorySection.vue"]
    class C04["C04 · ProductRow.vue"]
    class C06["C06 · PantryDialogs.vue"]
    class C07["C07 · usePantry"]
    class C08["C08 · usePantryForm"]
    class C09["C09 · usePantryStorage"]
    class C10["C10 · domain/pantry"]
    class C11["C11 · pantryTypes"]
    class C12["C12 · pantryStorage"]
    C01 --> C03
    C01 --> C06
    C01 --> C07
    C03 --> C04
    C07 --> C08
    C07 --> C09
    C08 ..> C10
    C08 ..> C11
    C09 --> C12
```

**Definiciones de los nodos:** [C01](modelo-de-clases.md#c01) · [C03](modelo-de-clases.md#c03) · [C04](modelo-de-clases.md#c04) · [C06](modelo-de-clases.md#c06) · [C07](modelo-de-clases.md#c07) · [C08](modelo-de-clases.md#c08) · [C09](modelo-de-clases.md#c09) · [C10](modelo-de-clases.md#c10) · [C11](modelo-de-clases.md#c11) · [C12](modelo-de-clases.md#c12).

## CU-05 — Ajustar cantidad

**Objetivo:** aumentar o reducir en una unidad la cantidad actual.  
**Actor:** persona usuaria.  
**Disparador:** pulsa `+` o `−` en una fila del inventario.

**Flujo principal**
1. En vistas distintas de `Por reponer`, la fila muestra controles para sumar o restar una unidad.
2. El evento delega en la operación compartida `changeQuantity(item, amount)`, con `amount` igual a `1` o `-1`.
3. Se asigna `Math.max(0, item.quantity + amount)`, por lo que nunca se reduce por debajo de cero.

**Alternativas y excepciones**
- En el filtro `Por reponer` no se muestran los controles `+` y `−`; allí se muestran las acciones propias de esa lista.
- Al cambiar la cantidad puede cambiar la condición `quantity <= minimum` y, al recalcular, la pertenencia a `Por reponer`.

**Reglas:** ajuste de una unidad por pulsación y piso cero.  
**Resultado y persistencia:** cambia el elemento del inventario; el observador profundo guarda automáticamente en `despencasa.items.v1`. La clave del historial es independiente y no se modifica por este ajuste.

**Vista de clases:** vista parcial del [catálogo maestro](modelo-de-clases.md#catalogo-canonico); definiciones compartidas, sin repetir miembros.

```mermaid
classDiagram
    class C01["C01 · App.vue"]
    class C03["C03 · InventorySection.vue"]
    class C04["C04 · ProductRow.vue"]
    class C07["C07 · usePantry"]
    class C09["C09 · usePantryStorage"]
    class C10["C10 · domain/pantry"]
    class C12["C12 · pantryStorage"]
    C01 --> C03
    C03 --> C04
    C01 --> C07
    C07 ..> C10
    C07 --> C09
    C09 --> C12
```

**Definiciones de los nodos:** [C01](modelo-de-clases.md#c01) · [C03](modelo-de-clases.md#c03) · [C04](modelo-de-clases.md#c04) · [C07](modelo-de-clases.md#c07) · [C09](modelo-de-clases.md#c09) · [C10](modelo-de-clases.md#c10) · [C12](modelo-de-clases.md#c12).

## CU-06 — Marcar compra y deshacer

**Objetivo:** registrar la compra necesaria para que un producto supere su mínimo, con posibilidad de deshacer inmediatamente.  
**Actor:** persona usuaria.  
**Disparador:** pulsa la marca de compra en una fila de `Por reponer`.

**Flujo principal**
1. Solo los productos que cumplen `quantity <= minimum` aparecen en esta lista.
2. La fila presenta `Cantidad a comprar`, calculada como `max(1, minimum + 1 - quantity)`.
3. Al marcar compra, esa cantidad se suma a la cantidad anterior; el resultado queda en `minimum + 1` o más.
4. Se muestra un aviso con acción «Deshacer». El producto deja de cumplir el criterio de reposición y sale de la lista al recalcularse.

**Alternativas y excepciones**
- Si la persona usuaria activa «Deshacer» mientras el aviso está disponible, se restaura la cantidad anterior.
- El aviso tiene `timeout="3500"`; pasada su duración, la acción ya no se ofrece en la interfaz.

**Reglas:** cantidad de compra por `quantityToRestock`; la acción de deshacer conserva y restaura la cantidad previa.  
**Resultado y persistencia:** tanto la compra como la restauración modifican el inventario reactivo, persistido automáticamente en `despencasa.items.v1`.

**Vista de clases:** vista parcial del [catálogo maestro](modelo-de-clases.md#catalogo-canonico); definiciones compartidas, sin repetir miembros.

```mermaid
classDiagram
    class C01["C01 · App.vue"]
    class C03["C03 · InventorySection.vue"]
    class C04["C04 · ProductRow.vue"]
    class C07["C07 · usePantry"]
    class C09["C09 · usePantryStorage"]
    class C10["C10 · domain/pantry"]
    class C12["C12 · pantryStorage"]
    C01 --> C03
    C03 --> C04
    C01 --> C07
    C04 ..> C10
    C07 ..> C10
    C07 --> C09
    C09 --> C12
```

**Definiciones de los nodos:** [C01](modelo-de-clases.md#c01) · [C03](modelo-de-clases.md#c03) · [C04](modelo-de-clases.md#c04) · [C07](modelo-de-clases.md#c07) · [C09](modelo-de-clases.md#c09) · [C10](modelo-de-clases.md#c10) · [C12](modelo-de-clases.md#c12).

## CU-07 — Eliminar producto

**Objetivo:** retirar un producto activo del inventario.  
**Actor:** persona usuaria.  
**Disparador:** pulsa eliminar en la fila de un producto.

**Flujo principal**
1. En filas distintas de `Por reponer`, la persona usuaria pulsa eliminar y se abre un diálogo de confirmación con el nombre del producto.
2. Al confirmar, el producto se elimina del inventario por ID y se copia al historial de eliminados.
3. Antes de guardar la copia, se descartan del historial las entradas cuyo nombre coincida sin distinguir mayúsculas con el nombre eliminado; la comparación no considera la categoría, y se antepone la copia recién eliminada.
4. Se cierra el diálogo y se muestra la confirmación de eliminación.

**Alternativas y excepciones**
- Cancelar o cerrar el diálogo mediante su acción de cancelar no modifica inventario ni historial.
- La acción eliminar no se muestra en `Por reponer`.
- La aplicación no ofrece deshacer ni restauración directa de una eliminación. El historial sirve para sugerir/reutilizar datos al añadir, como se describe en CU-08.

**Reglas:** los duplicados activos se comprueban por categoría más nombre normalizado; al eliminar, la entrada histórica previa se busca solo por nombre sin distinguir mayúsculas, no por categoría. Son reglas diferentes del comportamiento actual.  
**Resultado y persistencia:** el inventario se guarda en `despencasa.items.v1` y el historial separado en `despencasa.deletedItems.v1`, ambos mediante persistencia local automática.

**Vista de clases:** vista parcial del [catálogo maestro](modelo-de-clases.md#catalogo-canonico); definiciones compartidas, sin repetir miembros.

```mermaid
classDiagram
    class C01["C01 · App.vue"]
    class C03["C03 · InventorySection.vue"]
    class C04["C04 · ProductRow.vue"]
    class C06["C06 · PantryDialogs.vue"]
    class C07["C07 · usePantry"]
    class C09["C09 · usePantryStorage"]
    class C10["C10 · domain/pantry"]
    class C12["C12 · pantryStorage"]
    C01 --> C03
    C03 --> C04
    C01 --> C06
    C01 --> C07
    C07 --> C09
    C09 --> C12
    C07 ..> C10
```

**Definiciones de los nodos:** [C01](modelo-de-clases.md#c01) · [C03](modelo-de-clases.md#c03) · [C04](modelo-de-clases.md#c04) · [C06](modelo-de-clases.md#c06) · [C07](modelo-de-clases.md#c07) · [C09](modelo-de-clases.md#c09) · [C10](modelo-de-clases.md#c10) · [C12](modelo-de-clases.md#c12).

## CU-08 — Reutilizar datos de un eliminado al añadir

**Objetivo:** aprovechar datos del historial de un producto eliminado al completar un alta nueva.  
**Actor:** persona usuaria.  
**Disparador:** escribe un nombre en el formulario de alta o elige una sugerencia de eliminados.

**Flujo principal**
1. Al escribir, el formulario busca coincidencias parciales en el nombre del historial: recorta el texto y compara en minúsculas con locale `es`.
2. Las sugerencias se ordenan con `localeCompare` en locale `es` y se limitan a un máximo de ocho.
3. Si la persona usuaria elige una sugerencia, o escribe un nombre que coincide exactamente con una entrada histórica, se rellenan nombre, categoría, unidad y mínimo.
4. La cantidad no se copia: permanece en el valor inicial `1`. Tampoco se copia el ID; el alta posterior crea un UUID nuevo.
5. La persona usuaria puede ajustar los datos y guardar. Se aplican las validaciones de CU-03, incluido el control de duplicado activo por categoría más nombre normalizado.

**Alternativas y excepciones**
- Si no hay texto o coincidencias, no se muestran sugerencias y el formulario se completa manualmente.
- Al eliminar, la deduplicación del historial compara el nombre sin distinguir mayúsculas y no la categoría: no se conserva una entrada distinta por cada categoría para el mismo nombre. La selección de una sugerencia no permite inferir un registro histórico separado por categoría.

**Reglas:** selección de sugerencia completa los cuatro campos indicados; coincidencia exacta al escribir completa categoría, unidad y mínimo; cantidad e ID no se reutilizan. La deduplicación del historial por nombre es distinta de la regla de duplicados activos por categoría y nombre.  
**Resultado y persistencia:** la selección por sí sola no restaura ni modifica un producto activo. Al guardar se crea un nuevo elemento persistido en `despencasa.items.v1`; el historial se lee desde `despencasa.deletedItems.v1`.

**Vista de clases:** vista parcial del [catálogo maestro](modelo-de-clases.md#catalogo-canonico); definiciones compartidas, sin repetir miembros.

```mermaid
classDiagram
    class C01["C01 · App.vue"]
    class C03["C03 · InventorySection.vue"]
    class C05["C05 · EmptyInventory.vue"]
    class C06["C06 · PantryDialogs.vue"]
    class C07["C07 · usePantry"]
    class C08["C08 · usePantryForm"]
    class C09["C09 · usePantryStorage"]
    class C10["C10 · domain/pantry"]
    class C11["C11 · pantryTypes"]
    class C12["C12 · pantryStorage"]
    C01 --> C03
    C01 --> C06
    C01 --> C07
    C03 --> C05
    C07 --> C08
    C07 --> C09
    C08 ..> C10
    C08 ..> C11
    C09 --> C12
    C12 ..> C10
```

**Definiciones de los nodos:** [C01](modelo-de-clases.md#c01) · [C03](modelo-de-clases.md#c03) · [C05](modelo-de-clases.md#c05) · [C06](modelo-de-clases.md#c06) · [C07](modelo-de-clases.md#c07) · [C08](modelo-de-clases.md#c08) · [C09](modelo-de-clases.md#c09) · [C10](modelo-de-clases.md#c10) · [C11](modelo-de-clases.md#c11) · [C12](modelo-de-clases.md#c12).
