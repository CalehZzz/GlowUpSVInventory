/**
 * GlowUpSV Inventory — configuración.
 * Proyecto Firebase de GlowUpSV. No reutilizar credenciales de pico.
 *
 * Con USE_MOCK_DATA en false y claves reales, la UI habla con Firestore.
 * EmailJS sigue desactivado: las facturas por correo usan esos placeholders.
 */
window.GLOWUPSV_CONFIG = {
  USE_MOCK_DATA: false,
  STORE_URL: 'https://glowupsv.com',
  IMAGE_BASE: 'https://glowupsv.com/imagenes/',
  NOTIFY_EMAIL: 'glowupsvsupport@gmail.com',
  DEMO_EMAIL: 'admin@glowupsv.local',
  DEMO_PASSWORD: 'glowup',
  firebase: {
    apiKey: 'AIzaSyAl3JT6DA0FpPFFOyKAcEUF-R_2gWkoC0A',
    authDomain: 'glowupsv-d0dc0.firebaseapp.com',
    projectId: 'glowupsv-d0dc0',
    storageBucket: 'glowupsv-d0dc0.firebasestorage.app',
    messagingSenderId: '572440993302',
    appId: '1:572440993302:web:670ef92c47361413c19f37',
    measurementId: 'G-NLB1HGH2TM'
  },
  emailjs: {
    serviceId: 'YOUR_EMAILJS_SERVICE_ID',
    templateId: 'YOUR_EMAILJS_TEMPLATE_ID',
    publicKey: 'YOUR_EMAILJS_PUBLIC_KEY'
  }
};

window.glowupsvConfigIsPlaceholder = function (cfg) {
  cfg = cfg || window.GLOWUPSV_CONFIG || {};
  const fb = cfg.firebase || {};
  const vals = [fb.apiKey, fb.projectId, fb.appId];
  return vals.some(function (v) {
    return !v || String(v).indexOf('YOUR_') === 0;
  });
};

window.glowupsvUseMock = function () {
  const cfg = window.GLOWUPSV_CONFIG || {};
  return cfg.USE_MOCK_DATA !== false || window.glowupsvConfigIsPlaceholder(cfg);
};
