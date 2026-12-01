# Ma journée

Appli d'une page (installable sur téléphone) qui montre la journée de Clément en un coup d'œil : agenda, profil de la journée, créneaux libres, météo, trajets, forme COROS, séance du jour, athlètes Nolio, compte à rebours du trail, tâches et mails non lus. Onglet « Mon activité » : résumé du tableau de bord des séances et recettes et du fichier partagé de la salle.

## Comment ça marche

- `index.html` : l'appli (GitHub Pages). Elle lit `data.enc.json` et le déchiffre avec le code d'accès tapé une fois sur l'appareil.
- `data.enc.json` : les données **chiffrées** (AES-GCM, clé dérivée du code par PBKDF2). Sans le code, le fichier est illisible, même si le dépôt est public.
- `tools/build.mjs` : vérifie un `data.json` en clair et écrit `data.enc.json`. Le `data.json` en clair n'est jamais envoyé sur GitHub (`.gitignore`).
- Une tâche planifiée Claude remplit les données tous les jours à **6h55** et **19h45** (aujourd'hui + demain), puis pousse `data.enc.json`.

## Mettre à jour à la main

```
MJ_CODE="le-code" node tools/build.mjs /chemin/data.json
git add data.enc.json && git commit -m "Données du jour" && git push
```

Format attendu : voir `tools/exemple-data.json`.

## Installer sur l'iPhone

Ouvrir l'adresse GitHub Pages dans Safari → Partager → « Sur l'écran d'accueil ».
