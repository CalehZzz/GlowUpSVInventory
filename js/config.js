/**
 * GlowUpSV Inventory — configuración.
 * El dueño rellenará Firestore/EmailJS cuando exista el proyecto.
 * No reutilizar credenciales de pico.
 *
 * Mientras USE_MOCK_DATA sea true (o falten claves reales), la UI
 * usa datos locales de demostración y no contacta Firestore.
 */
window.GLOWUPSV_CONFIG = {
  USE_MOCK_DATA: true,
  STORE_URL: 'https://glowupsv.com',
  IMAGE_BASE: 'https://glowupsv.com/imagenes/',
  NOTIFY_EMAIL: 'glowupsvsupport@gmail.com',
  DEMO_EMAIL: 'admin@glowupsv.local',
  DEMO_PASSWORD: 'glowup',
  firebase: {
    apiKey: 'YOUR_FIREBASE_API_KEY',
    authDomain: 'YOUR_PROJECT.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_PROJECT.firebasestorage.app',
    messagingSenderId: 'YOUR_SENDER_ID',
    appId: 'YOUR_APP_ID',
    measurementId: 'YOUR_MEASUREMENT_ID'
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
