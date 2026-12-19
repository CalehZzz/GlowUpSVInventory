# GlowUpSV Inventory

Inventario y despacho de GlowUpSV: tienda en línea de looksmaxxing y grooming para hombres, con envío a domicilio. No hay sucursales, retiro en tienda ni stock por sede.

La interfaz sigue el flujo de PICOInventory (almacén, restock, pedidos, promociones, estadísticas, facturas), rebranded a GlowUpSV.

## Datos

Firestore, EmailJS y Wompi se conectarán cuando el dueño entregue un proyecto nuevo. **No uses credenciales de pico.**

Hasta entonces la app corre en modo demostración con datos locales (`js/config.js`, `USE_MOCK_DATA: true`).

Acceso demo:

- Correo: `admin@glowupsv.local`
- Contraseña: `glowup`
- PIN de estadísticas / ventas: `1234`

Cuando existan las claves reales, pega la config en `js/config.js`, pon `USE_MOCK_DATA: false` y carga el SDK de Firebase en `index.html`.

## Desarrollo

Sirve la carpeta como sitio estático, por ejemplo:

```bash
python3 -m http.server 8080
```

Abre `http://localhost:8080`.

## Pruebas

```bash
node test/product-search-rules.test.js
node test/extra-images-rules.test.js
node test/pedido-factura-rules.test.js
node test/pines-soldados-rules.test.js
node test/preventa-rules.test.js
```
