# SneakerLab Control

Sitio control para experimento A/B de tesis sobre ecommerce de calzado.

## Qué incluye

- Catálogo de 20 productos
- Ficha de producto
- Carrito
- Checkout de prueba
- Tracking preparado para clicks, scroll depth, tiempo por ruta, add to cart, begin checkout y submit checkout

## Importante sobre este ZIP

Este paquete **no incluye `package-lock.json`** a propósito.

La versión anterior llevaba un lockfile generado en un entorno interno, con URLs de resolución no válidas para Vercel. Eso podía romper `npm install`.

## Cómo correr localmente

```bash
npm install
npm run dev
```

Luego abre `http://localhost:3000`.

## Cómo subirlo a GitHub y Vercel

1. Crea un repositorio nuevo en GitHub.
2. Sube todo el contenido de esta carpeta.
3. En Vercel, elige **Add New Project**.
4. Conecta tu repositorio.
5. Framework preset: **Next.js**.
6. Deploy.

## Tracking

El sitio empuja eventos a:

```js
window.__abAnalyticsQueue
```

También deja listas estas llamadas para integración futura:

```js
window.posthog?.capture(event, payload)
window.clarity?.("event", event)
```
