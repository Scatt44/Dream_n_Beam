// Saugus žaidimo paleidimas.
// 3D bibliotekos pirmiausia ieškomos vietiniame libs/ aplanke.
// Kol libs/ failai neįdėti, naudojami tik du aiškiai nurodyti CDN šaltiniai.
'use strict';
const GAME_FILES = [
  'js/core.js', 'js/world.js', 'js/nature.js', 'js/house.js', 'js/character.js',
  'js/input.js', 'js/build.js', 'js/vehicle.js', 'js/models.js',
  'js/environment.js', 'js/suv.js', 'js/shadows.js', 'js/main.js'
];
const loadScript = url => new Promise((resolve, reject) => {
  const script = document.createElement('script');
  script.src = url;
  script.async = false;
  script.onload = resolve;
  script.onerror = () => { script.remove(); reject(new Error('Nepavyko įkelti: ' + url)); };
  document.head.appendChild(script);
});
async function loadFirst(urls) {
  let lastError;
  for (const url of urls) {
    try { await loadScript(url); return true; }
    catch (error) { lastError = error; }
  }
  throw lastError || new Error('Nepavyko įkelti bibliotekos');
}
(async () => {
  const hint = document.getElementById('hint');
  try {
    await loadFirst([
      'libs/three.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
    ]);
    await loadFirst([
      'libs/GLTFLoader.js',
      'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'
    ]);
    for (const file of GAME_FILES) await loadScript(file);
  } catch (error) {
    if (hint) hint.textContent = 'Nepavyko paleisti 3D žaidimo. Patikrink interneto ryšį ir js/libs failus. Daugiau informacijos: ' + error.message;
    console.error('Žaidimo paleidimo klaida:', error);
  }
})();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(error => console.warn('Service Worker neįdiegtas:', error));
}
