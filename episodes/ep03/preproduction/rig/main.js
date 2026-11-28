import { FRAMES } from './frames.js';
const id = new URLSearchParams(location.search).get('f');
(async () => {
  try {
    await Promise.all(['800 40px Cairo', '600 40px Cairo', '400 40px Plex', '600 40px Plex', '700 40px Ruqaa'].map(f => document.fonts.load(f, 'ابجد abc')));
    await FRAMES[id]();
    window.__ready = true;
  } catch (e) { console.error(e); window.__error = String(e && e.stack || e); }
})();
