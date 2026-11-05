# Mini JavaScript Framework

Framework educativo escrito con JavaScript y la API del DOM.
Su implementación está en un único archivo: src/mini-framework.js.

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

## Documentación

- [Guía de uso](docs/getting-started.md)
- [Referencia técnica](docs/technical-reference.md)

## Alcance

Los hijos se comparan por posición, sin reconciliación por claves.
No incluye fragmentos JSX, hooks ni renderizado en servidor.
El estado permanece en memoria.