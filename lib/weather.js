'use strict';
// Optional local weather for the office view. Off until the owner writes a city.
//  - the city is looked up once on OpenStreetMap (Nominatim), when the owner saves it
//  - the forecast comes from MET Norway (CC BY 4.0, free for commercial use too): the server asks, never the browser,
//    with coordinates rounded to about 1 km, and keeps the answer for at least 30 minutes
// Nothing else is sent: no names, no company data.
const fs = require('fs');
const path = require('path');

const KEEP_MS = 30 * 60000;

// MET symbol codes ("lightrainshowers_day", "heavysnow", "partlycloudy_night"…) → the few skies the page can draw
function skyOf(code) {
  const c = String(code || '').split('_')[0];
  if (c.includes('thunder')) return 'thunder';
  if (c.includes('snow') || c.includes('sleet')) return 'snow';
  if (c.includes('rain')) return c.startsWith('heavy') ? 'downpour' : 'rain';
  if (c === 'fog') return 'fog';
  if (c === 'cloudy') return 'cloudy';
  if (c === 'partlycloudy' || c === 'fair') return 'partly';
  return 'clear';
}

module.exports = function makeWeather({ DATA, version }) {
  const FILE = path.join(DATA, 'weather.json');
  const headers = { 'user-agent': `RebelCompany/${version} github.com/FrankEmiro/rebel-company-open` };
  const read = () => { try { const j = JSON.parse(fs.readFileSync(FILE, 'utf8')); return j && j.city ? j : null; } catch { return null; } };
  const ask = async (url) => { const r = await fetch(url, { headers, signal: AbortSignal.timeout(10000) }); if (!r.ok) throw new Error(`http_${r.status}`); return r; };
  let cache = null, pending = null, last = 0;   // cache: { key, until, data }

  async function forecast(place) {
    const key = `${place.lat},${place.lon}`;
    if (cache && cache.key === key && Date.now() < cache.until) return cache.data;
    if (cache && cache.key !== key) cache = null;
    if (!pending && Date.now() - last > 60000) {   // after a failure, wait a minute before asking again
      last = Date.now();
      pending = (async () => {
        const r = await ask(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${place.lat}&lon=${place.lon}`);
        const now = (await r.json()).properties.timeseries[0].data;
        const next = now.next_1_hours || now.next_6_hours || {};
        const data = { sky: skyOf(next.summary && next.summary.symbol_code), temp: Math.round(now.instant.details.air_temperature) };
        cache = { key, data, until: Math.max(Date.now() + KEEP_MS, Date.parse(r.headers.get('expires') || '') || 0) };
      })().catch(() => {}).finally(() => { pending = null; });
    }
    if (pending) await pending;
    return cache && cache.key === key ? cache.data : null;
  }

  async function status() {
    const place = read();
    if (!place) return { on: false };
    return { on: true, city: place.city, ...(await forecast(place) || {}) };
  }

  async function set(city, lang) {
    city = String(city || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!city) { try { fs.unlinkSync(FILE); } catch {} cache = null; return { on: false }; }
    const r = await ask(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&featureType=settlement&accept-language=${lang === 'it' ? 'it' : 'en'}&q=${encodeURIComponent(city)}`);
    const hit = (await r.json())[0];
    if (!hit) return null;
    fs.mkdirSync(DATA, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify({ city: hit.name || city, lat: (+hit.lat).toFixed(2), lon: (+hit.lon).toFixed(2) }));
    last = 0;
    return status();
  }

  return { status, set, skyOf };
};
