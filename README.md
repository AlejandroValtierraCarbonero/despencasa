# Despensa Casa

Aplicación para registrar alimentos y productos de limpieza del hogar, controlar cantidades y señalar lo que está por reponer. La información se guarda en el almacenamiento local del navegador.

## Desarrollo

```sh
npm install
npm run dev
```

## Verificación y compilación

```sh
npm run build
npm run preview
```

La compilación ejecuta `vue-tsc -b` para comprobar los tipos y luego genera el sitio estático con Vite.

## Organización del código

Las vistas se componen desde `src/App.vue`; los componentes de interfaz están en `src/components/` y la lógica reutilizable en `src/composables/`. Los estilos se agrupan por área en `src/styles/`. Se procura que los archivos de código fuente no superen aproximadamente 200 líneas, separándolos por responsabilidad cuando facilita su mantenimiento; los archivos generados y de configuración pueden ser mayores.

## Casos de uso

Consulta el [catálogo, diagrama general y fichas de los ocho casos de uso](docs/casos-de-uso.md) para ver cómo se consulta y gestiona el inventario. El [modelo maestro de clases y matriz de trazabilidad](docs/modelo-de-clases.md) documenta la arquitectura UML vigente y vincula cada caso con módulos, operaciones y controles de interfaz.

## Agentes de documentación

El repositorio incluye agentes personalizados de Copilot en `.github/agents/` para buscar, validar, verificar y mantener la documentación. La revisión completa se coordina desde `documentacion-coordinador`; los agentes de búsqueda, pertenencia y validación funcionan solo en lectura, mientras que el agente de mantenimiento solo puede modificar documentación.

## Producción

Cada cambio en `main` se publica automáticamente mediante GitHub Pages:
https://alejandrovaltierracarbonero.github.io/despencasa/
