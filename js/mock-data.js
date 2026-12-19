/**
 * Catálogo local de demostración para GlowUpSV.
 * No proviene de pico ni de Firestore.
 */
(function (global) {
  const now = Date.now();
  const day = 86400000;
  const monthKey = (function () {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth()).padStart(2, '0');
  })();

  const productos = [
    { id: 'gu-serum-nia', name: 'Sérum niacinamida 10%', desc: 'Sérum facial para poros, brillo y tono irregular. Uso diario AM/PM.', categoria: 'Piel', cost: 6.5, price: 18.9, stock: 42, imageUrl: '', createdAt: now - 18 * day, updatedAt: now - 2 * day, slug: 'serum-niacinamida-10--gu-seru', orden: 1 },
    { id: 'gu-limpiador', name: 'Limpiador ácido salicílico', desc: 'Gel de limpieza para piel grasa o con acné. No reseca.', categoria: 'Piel', cost: 4.2, price: 12.5, stock: 36, imageUrl: '', createdAt: now - 17 * day, updatedAt: now - 2 * day, slug: 'limpiador-acido-salicilico--gu-limp', orden: 2 },
    { id: 'gu-fps50', name: 'Protector solar facial FPS 50', desc: 'Textura ligera, sin rastro blanco. Ideal para uso diario.', categoria: 'Piel', cost: 5.8, price: 16.0, stock: 28, imageUrl: '', createdAt: now - 16 * day, updatedAt: now - day, slug: 'protector-solar-facial-fps-50--gu-fps5', orden: 3 },
    { id: 'gu-ojos', name: 'Contorno de ojos cafeína', desc: 'Reduce bolsas y ojeras. Aplicar con toques suaves.', categoria: 'Piel', cost: 4.9, price: 14.75, stock: 19, imageUrl: '', createdAt: now - 15 * day, updatedAt: now - day, slug: 'contorno-de-ojos-cafeina--gu-ojos', orden: 4, descuentoPct: 10 },
    { id: 'gu-crema', name: 'Crema ceramidas noche', desc: 'Hidratación de barrera cutánea. Piel seca o irritada.', categoria: 'Piel', cost: 5.1, price: 15.25, stock: 24, imageUrl: '', createdAt: now - 14 * day, updatedAt: now - day, slug: 'crema-ceramidas-noche--gu-crem', orden: 5 },
    { id: 'gu-aceite-barba', name: 'Aceite para barba sándalo', desc: 'Suaviza, hidrata y deja aroma amaderado discreto.', categoria: 'Barba', cost: 3.8, price: 13.5, stock: 31, imageUrl: '', createdAt: now - 13 * day, updatedAt: now - 3 * day, slug: 'aceite-para-barba-sandalo--gu-acei', orden: 6 },
    { id: 'gu-balsamo', name: 'Bálsamo para barba mate', desc: 'Fija sin brillo. Control de volumen y puntas.', categoria: 'Barba', cost: 3.4, price: 11.9, stock: 22, imageUrl: '', createdAt: now - 12 * day, updatedAt: now - 3 * day, slug: 'balsamo-para-barba-mate--gu-bals', orden: 7 },
    { id: 'gu-arcilla', name: 'Arcilla mate para cabello', desc: 'Fijación media, acabado natural. Fácil de lavar.', categoria: 'Cabello', cost: 3.1, price: 10.5, stock: 40, imageUrl: '', createdAt: now - 11 * day, updatedAt: now - 4 * day, slug: 'arcilla-mate-para-cabello--gu-arci', orden: 8 },
    { id: 'gu-shampoo', name: 'Shampoo anticaspa zinc', desc: 'Limpieza profunda del cuero cabelludo. Uso 3 veces por semana.', categoria: 'Cabello', cost: 3.6, price: 9.9, stock: 8, imageUrl: '', createdAt: now - 10 * day, updatedAt: now - 4 * day, slug: 'shampoo-anticaspa-zinc--gu-sham', orden: 9 },
    { id: 'gu-perfume', name: 'Eau de parfum ámbar 50 ml', desc: 'Notas de ámbar, cedro y pimienta. Duración de día.', categoria: 'Fragancia', cost: 9.4, price: 29.0, stock: 14, imageUrl: '', createdAt: now - 9 * day, updatedAt: now - 5 * day, slug: 'eau-de-parfum-ambar-50-ml--gu-perf', orden: 10 },
    { id: 'gu-guasha', name: 'Gua sha de acero', desc: 'Masaje facial para desinflamar y definir mandíbula.', categoria: 'Herramientas', cost: 2.4, price: 8.5, stock: 27, imageUrl: '', createdAt: now - 8 * day, updatedAt: now - 5 * day, slug: 'gua-sha-de-acero--gu-guas', orden: 11 },
    { id: 'gu-kit', name: 'Kit glow-up inicial', desc: 'Limpiador, sérum, FPS y aceite de barba. Rutina de 4 pasos.', categoria: 'Kits', cost: 16.0, price: 42.0, stock: 11, imageUrl: '', createdAt: now - 7 * day, updatedAt: now - 1 * day, slug: 'kit-glow-up-inicial--gu-kit', orden: 12 }
  ];

  const categorias = {
    lista: ['Piel', 'Barba', 'Cabello', 'Fragancia', 'Herramientas', 'Kits']
  };

  const pedidos = [
    {
      id: 'ped-1001',
      code: 'GU-1001',
      name: 'Carlos Méndez',
      email: 'carlos@correo.com',
      phone: '7000-1111',
      status: 'pending',
      tipoEntrega: 'domicilio',
      sucursal: 'domicilio',
      direccion: 'Col. Escalón, San Salvador',
      metodoPago: 'efectivo',
      paymentStatus: 'efectivo',
      envioCosto: 2.5,
      items: [
        { id: 'gu-serum-nia', name: 'Sérum niacinamida 10%', qty: 1, price: 18.9, cost: 6.5 },
        { id: 'gu-fps50', name: 'Protector solar facial FPS 50', qty: 1, price: 16.0, cost: 5.8 }
      ],
      total: 34.9,
      createdAt: now - 0.4 * day
    },
    {
      id: 'ped-1002',
      code: 'GU-1002',
      name: 'Andrés Portillo',
      email: 'andres@correo.com',
      phone: '7000-2222',
      status: 'delivered',
      tipoEntrega: 'domicilio',
      sucursal: 'domicilio',
      direccion: 'Santa Tecla, La Libertad',
      metodoPago: 'tarjeta',
      paymentStatus: 'paid',
      envioCosto: 2.5,
      costoEnvioReal: 2.1,
      items: [
        { id: 'gu-kit', name: 'Kit glow-up inicial', qty: 1, price: 42.0, cost: 16.0 }
      ],
      total: 42.0,
      createdAt: now - 2 * day,
      deliveredAt: now - 1.5 * day
    },
    {
      id: 'ped-1003',
      code: 'GU-1003',
      name: 'Luis Herrera',
      email: 'luis@correo.com',
      phone: '7000-3333',
      status: 'cancelled',
      tipoEntrega: 'domicilio',
      sucursal: 'domicilio',
      direccion: 'Soyapango, San Salvador',
      metodoPago: 'efectivo',
      paymentStatus: 'efectivo',
      envioCosto: 2.5,
      items: [
        { id: 'gu-perfume', name: 'Eau de parfum ámbar 50 ml', qty: 1, price: 29.0, cost: 9.4 }
      ],
      total: 29.0,
      createdAt: now - 3 * day
    }
  ];

  const ventas = [
    {
      id: 'ven-1002',
      orderNumber: 'ORD-1002',
      mes: monthKey,
      sucursal: 'domicilio',
      timestamp: now - 1.5 * day,
      qty: 1,
      total: 44.5,
      costTotal: 16.0,
      seller: 'tienda-online',
      items: [{ pid: 'gu-kit', productName: 'Kit glow-up inicial', qty: 1, precioUnit: 42, total: 42 }]
    }
  ];

  const facturas = [
    {
      id: 'fac-00001',
      numFactura: 'FAC-00001',
      mes: monthKey,
      sucursal: 'domicilio',
      timestamp: now - 1.5 * day,
      fromOrder: 'ped-1002',
      cliente: 'Andrés Portillo',
      total: 44.5,
      envioCosto: 2.5,
      tipoEntrega: 'domicilio',
      items: [{ name: 'Kit glow-up inicial', qty: 1, price: 42 }]
    }
  ];

  global.GLOWUPSV_MOCK_DATA = {
    productos: productos,
    grupos: [],
    categorias: categorias,
    pedidos: pedidos,
    ventas: ventas,
    'ventas-eliminadas': [],
    facturas: facturas,
    descuentos: [
      { id: 'desc-empleado', nombre: 'Cliente frecuente', porcentaje: 8, createdAt: now - 20 * day }
    ],
    'discount-codes': [
      { id: 'code-glow10', code: 'GLOW10', porcentaje: 10, activo: true, createdAt: now - 10 * day }
    ],
    'stamp-cards': [],
    creditos: [],
    gastos: [],
    ingresos: [],
    'restock-historial': [
      {
        id: 'rst-1',
        productId: 'gu-shampoo',
        productName: 'Shampoo anticaspa zinc',
        sucursal: 'central',
        unidadesAgregadas: 24,
        stockAnterior: 8,
        stockNuevo: 32,
        costoAnterior: 3.6,
        costoNuevo: 3.6,
        costoPaquete: 86.4,
        afectaCostos: true,
        fecha: new Date(now - 6 * day).toLocaleDateString('es'),
        createdAt: now - 6 * day,
        mes: monthKey
      }
    ],
    'pedidos-preventa': [],
    'estadisticas-historial': [],
    estadisticas: {
      Central: {
        ventas: 44.5,
        costos: 102.4,
        ingresos: 0,
        'unidades vendidas': 1,
        'numero de ventas': 1,
        ventasCreditos: 0,
        pedidosEntregados: 1,
        pedidosCancelados: 1,
        pedidosPendientes: 1,
        ingresosPedidos: 42,
        costosPedidos: 18.1,
        ingresosEnvio: 2.5,
        costosEnvio: 2.1,
        comisionesStripe: 0,
        comisionesWompi: 0
      },
      _meta: {
        ultimoMes: monthKey,
        facturaSeq: 1,
        migracionCentralV1: true,
        migracionCentralV2LegacyCleared: true,
        seedInversionCdbDone: true,
        updatedAt: now
      }
    },
    config: {
      categorias: categorias
    },
    mail: []
  };
})(window);
