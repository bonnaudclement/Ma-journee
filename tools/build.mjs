// Chiffre data.json -> data.enc.json pour l'appli « Ma journée ».
// Usage : MJ_CODE="le-code" node tools/build.mjs chemin/vers/data.json
// Le fichier en clair n'est jamais écrit dans le dépôt.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const src = process.argv[2];
const code = process.env.MJ_CODE;
if (!src || !code) { console.error('Usage : MJ_CODE="code" node tools/build.mjs data.json'); process.exit(1); }

const d = JSON.parse(readFileSync(src, 'utf8'));
const errs = [];
const isISO = v => typeof v === 'string' && !isNaN(Date.parse(v));
if (!isISO(d.updated)) errs.push('updated doit être une date ISO');
if (!d.days || typeof d.days !== 'object') errs.push('days manquant');
for (const [k, day] of Object.entries(d.days || {})) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) errs.push(`clé de jour invalide : ${k}`);
  for (const e of day.events || []) {
    if (!e.t) errs.push(`${k} : événement sans titre`);
    if (!e.allDay && (!isISO(e.start) || !isISO(e.end))) errs.push(`${k} : "${e.t}" sans start/end ISO`);
  }
  if (!Array.isArray(day.events)) errs.push(`${k} : events doit être une liste`);
}
if (!Array.isArray(d.taches)) errs.push('taches doit être une liste');
if (!Array.isArray(d.mails)) errs.push('mails doit être une liste');
if (errs.length) { console.error('Données invalides :\n- ' + errs.join('\n- ')); process.exit(2); }

const enc = new TextEncoder();
const b64 = u => Buffer.from(u).toString('base64');
const iter = 310000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const km = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(d))));

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'data.enc.json');
writeFileSync(out, JSON.stringify({ v: 1, iter, salt: b64(salt), iv: b64(iv), ct: b64(ct) }) + '\n');
console.log(`OK : ${Object.keys(d.days).length} jour(s), ${d.taches.length} tâche(s), ${d.mails.length} mail(s) -> data.enc.json`);
