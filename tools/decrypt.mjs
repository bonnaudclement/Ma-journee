// Déchiffre data.enc.json vers un fichier en clair HORS du dépôt.
// Usage : MJ_CODE="le-code" node tools/decrypt.mjs /tmp/mj/data.json
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const out = process.argv[2], code = process.env.MJ_CODE;
if (!out || !code) { console.error('Usage : MJ_CODE="code" node tools/decrypt.mjs /tmp/mj/data.json'); process.exit(1); }
const repo = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
if (resolve(out).startsWith(repo)) { console.error('Refusé : le fichier en clair doit être écrit hors du dépôt.'); process.exit(1); }
const p = JSON.parse(readFileSync(join(repo, 'data.enc.json'), 'utf8'));
const b = s => Buffer.from(s, 'base64');
const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(p.salt), iterations: p.iter, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(p.iv) }, key, b(p.ct));
writeFileSync(out, Buffer.from(pt));
console.log('OK : ' + out);
