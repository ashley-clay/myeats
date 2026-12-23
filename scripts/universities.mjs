// Reads and checks universities/<id>/config.json. Used by the build, the collector and the tests.
import Ajv from 'ajv';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const check = new Ajv({ allErrors: true, strict: false }).compile(JSON.parse(fs.readFileSync(path.join(root, 'universities/schema.json'), 'utf8')));

export function problems(u, folder) {
  const out = check(u) ? [] : check.errors.map(e => `${e.instancePath || '/'} ${e.message}`);
  if (folder && u.id !== folder) out.push(`id is "${u.id}" but the folder is "${folder}"`);
  if (u.timezone) try { new Intl.DateTimeFormat('en-US', { timeZone: u.timezone }); } catch { out.push(`"${u.timezone}" isn't a time zone`); }
  return out;
}
export const works = u => u.dining?.status === 'verified' || u.events.status === 'verified';
export function loadUniversities(dir = path.join(root, 'universities')) {
  return fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => {
    const file = path.join(dir, d.name, 'config.json'), u = JSON.parse(fs.readFileSync(file, 'utf8')), bad = problems(u, d.name);
    if (bad.length) throw new Error(`${file}\n  ${bad.join('\n  ')}`);
    return u;
  }).sort((a, b) => a.name.localeCompare(b.name));
}
