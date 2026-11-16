# fawaris

Consola web de superadministración de la plataforma EduAgenda.

## Requisitos

- Node.js 22.18+ o 24.12+
- API `deneb` disponible en `http://localhost:3000/api`

## Configuración

```sh
pnpm install
pnpm dev
```

Variable opcional:

```env
VITE_API_URL=http://localhost:3000/api
```

## Acceso de desarrollo

```text
Correo: superadmin@cygnus.com
Contraseña: admin123
```

El backend debe tener ejecutado el seed (`POST /api/seed`).

## Rutas

- `/login` — acceso de superadministrador y recuperación de contraseña.
- `/dashboard` — métricas globales y alertas de cobro.
- `/instituciones` — listado, filtros y exportación de tenants.
- `/instituciones/nueva` — alta de institución y director.
- `/instituciones/:id` — detalle, facturación, usuarios y módulos.
- `/cobros` — reporte financiero y registro manual de pagos.

## Scripts

```sh
pnpm dev          # servidor de desarrollo
pnpm type-check   # verificación de tipos
pnpm lint         # oxlint + eslint
pnpm test:unit    # pruebas Vitest
pnpm build        # build de producción
```

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
pnpm install
```

### Compile and Hot-Reload for Development

```sh
pnpm dev
```

### Type-Check, Compile and Minify for Production

```sh
pnpm build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
pnpm test:unit
```

### Lint with [ESLint](https://eslint.org/)

```sh
pnpm lint
```
