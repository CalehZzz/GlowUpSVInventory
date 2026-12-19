# GlowUpSV Inventory

Inventario y despacho de GlowUpSV: tienda en línea de looksmaxxing para hombres, con envío a domicilio. No hay sucursales, retiro en tienda ni stock por sede.

La interfaz sigue el flujo de PICOInventory (almacén, restock, pedidos, promociones, estadísticas, facturas), rebranded a GlowUpSV.

## Datos

Firestore usa el proyecto Firebase de GlowUpSV (`glowupsv-d0dc0`). **No uses credenciales de pico.**

`js/config.js` tiene la config web del inventario, `USE_MOCK_DATA: false` y el SDK real de Firebase. El acceso ya no es el usuario de demostración: hace falta una cuenta de Firebase Auth con el claim de administrador.

EmailJS sigue con placeholders (`YOUR_EMAILJS_*`) para el envío de facturas. Los avisos de pedido se escriben en la colección Firestore `mail`.

Acceso demo (solo si se vuelve a `USE_MOCK_DATA: true`):

- Correo: `admin@glowupsv.local`
- Contraseña: `glowup`
- PIN de estadísticas / ventas: `1234`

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
