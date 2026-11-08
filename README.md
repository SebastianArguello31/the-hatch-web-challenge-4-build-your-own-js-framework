# Mini JavaScript Framework

Framework educativo escrito con JavaScript y la API del DOM.
Su implementación está en un único archivo: [src/mini-framework.js](src/mini-framework.js).
El código contiene comentarios para seguir el renderizado y el flujo de estado.

## Funcionalidades

- Elementos virtuales y componentes funcionales.
- JSX mediante Vite, sin React.
- Eventos del DOM.
- Estado centralizado con acciones, reducer y suscripciones.
- Actualización del DOM comparando árboles virtuales.
- Listas y contenido condicional.

## Ejecutar el ejemplo

Utiliza Node.js compatible con Vite 8, por ejemplo Node 22.12 o una versión posterior de la rama 22.

Desde la raíz del repositorio:

    npm install
    npm run dev

Si ya tienes el `package-lock.json` del repositorio, utiliza `npm ci` en lugar de `npm install` para reproducir sus versiones.

Abre la dirección indicada por Vite.

El contador demuestra la integración del framework.
La aplicación de tareas pertenece a otro repositorio.

## Compilar

    npm run build
    npm run preview

La compilación del ejemplo se genera en dist.

## Pruebas

Con npm run dev activo, abre /tests/.

La suite contiene siete pruebas de componentes, renderizado, propiedades, eventos, conservación del foco y estado.
El resultado esperado es **7/7**. Abrir la página ejecuta las pruebas; compilar el ejemplo no las ejecuta. No hay un script `npm test` en este repositorio.

## Estructura y recorrido del código

| Archivo | Responsabilidad |
| --- | --- |
| `src/mini-framework.js` | Elementos virtuales, actualización del DOM y store. |
| `examples/basic-example/main.jsx` | Contador con componentes, acciones y suscripción. |
| `examples/basic-example/index.html` | Contenedor y entrada del ejemplo. |
| `examples/basic-example/tests/` | Pruebas en el navegador durante desarrollo. |
| `vite.config.js` | Transformación de JSX, raíz del ejemplo y salida a `dist`. |

Empieza por `main.jsx`: un clic despacha una acción, el reducer calcula el estado y la suscripción llama a `render`. Después sigue `createElement`, `render` y `patch` en el framework.

## Uso desde otro repositorio

Copia `src/mini-framework.js` al proyecto consumidor e importa sus funciones desde esa copia. No se instala ni se actualiza automáticamente desde npm.

La aplicación de tareas utiliza `src/framework/mini-framework.js`. Tras actualizar el original, copia nuevamente el archivo y verifica la aplicación. Su persistencia en `localStorage` pertenece a la aplicación, no al framework.

## Documentación

- [Guía de uso](docs/getting-started.md)
- [Referencia técnica](docs/technical-reference.md)

## Alcance

Los hijos se comparan por posición, sin reconciliación por claves.
No incluye fragmentos JSX, hooks ni renderizado en servidor.
El estado permanece en memoria.
