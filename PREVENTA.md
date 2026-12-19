# Pedidos preventa

Sección de inventario (`Preventa → Pedidos preventa`) para apartados de productos GlowUpSV.

## Stats

- Cada **abono del cliente** se registra al momento como venta del mes.
- Cada **pago GlowUpSV a la tarjeta** se registra al momento como gasto.
- **Completar** solo marca el pedido; no vuelve a sumar stats. Requiere cliente 100% y GlowUpSV 100%.

## Firestore

Cuando exista el proyecto GlowUpSV, publicar la regla admin para `pedidos-preventa`. No reutilizar el proyecto de pico.
