/**
 * Entry point of the application.
 * Loads the localization matching the lang attribute of the page,
 * followed by the language specific app module and the default foundries.
 */

// Match the server-rendered language, just as the production bundles do.
const language = (document.documentElement.lang || 'en').toLowerCase().split('-')[0];
window.KorAP = window.KorAP || {};
KorAP.Locale = KorAP.Locale || {};
// Load translations before any module can initialize interface text.
await import('../loc/dereko.js');
if (language === 'de')
  await import('../loc/de.js');
await Promise.all([
  import(language === 'de' ? './de.js' : './en.js'),
  import('../default.js')
]);
