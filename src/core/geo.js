// Distance and directions. Location is only read after the student taps "Use my location", and never leaves the phone.
export const miles = (a, b) => { const r = x => x * Math.PI / 180, h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2; return 7917.5 * Math.asin(Math.sqrt(h)); };
export const walk = mi => { const m = Math.max(1, Math.round(mi * 20)); return m > 90 ? `${mi.toFixed(mi < 10 ? 1 : 0)} miles` : `${m} min walk`; };
export const directions = p => `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${p.lat != null ? `${p.lat},${p.lon}` : encodeURIComponent(p.query)}`;
export const locate = () => new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lon: p.coords.longitude }), no, { maximumAge: 12e4, timeout: 1e4 }) : no(new Error('no location')));
