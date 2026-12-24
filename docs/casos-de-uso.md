# Diagrama de flujo de casos de uso

El diagrama resume las acciones disponibles para gestionar la despensa. El inventario y el historial de productos eliminados se guardan en el almacenamiento local del navegador; no se necesita una cuenta.

```mermaid
flowchart TD
    IN([Inicio]) --> LOAD[Leer inventario e historial guardados]
    LOAD --> HOME[Mostrar resumen e inventario]
    HOME --> ACTION{¿Qué quiere hacer?}

    ACTION -->|Consultar| SEARCH[Buscar por nombre o filtrar por categoría]
    SEARCH --> RESULTS[Mostrar coincidencias ordenadas o estado vacío]
    RESULTS --> HOME

    ACTION -->|Añadir o editar| FORM[Completar nombre, categoría, cantidad, unidad, mínimo y cantidad de compra opcional]
    FORM --> VALID{¿Campos válidos y sin duplicados?}
    VALID -->|No| ERROR[Mostrar errores y corregir el formulario]
    ERROR --> FORM
    VALID -->|Sí| SAVE[Guardar producto o cambios]
    SAVE --> HOME

    ACTION -->|Ajustar stock| QUANTITY[Sumar o restar una unidad, sin bajar de cero]
    QUANTITY --> STOCKSAVE[Guardar cambio]
    STOCKSAVE --> HOME

    ACTION -->|Reponer| LOW[Consultar productos con cantidad menor o igual al mínimo]
    LOW --> SELECT[Seleccionar producto y marcar compra]
    SELECT --> PURCHASE[Añadir la cantidad configurada o calcular la necesaria para superar el mínimo]
    PURCHASE --> UNDO{¿Deshacer la compra?}
    UNDO -->|Sí| RESTORE[Restaurar la cantidad anterior]
    RESTORE --> HOME
    UNDO -->|No| HOME

    ACTION -->|Eliminar| DELETE[Seleccionar producto]
    DELETE --> CONFIRM{¿Confirmar eliminación?}
    CONFIRM -->|Sí| REMOVE[Eliminar y guardar en el historial]
    REMOVE --> HOME
    CONFIRM -->|No| HOME

    SAVE -.-> LOCAL[(Almacenamiento local del navegador)]
    STOCKSAVE -.-> LOCAL
    PURCHASE -.-> LOCAL
    REMOVE -.-> LOCAL
    RESTORE -.-> LOCAL
```

Los cambios de cantidad, las altas, las ediciones y las eliminaciones se persisten automáticamente. La búsqueda y los filtros solo modifican la vista del inventario.
