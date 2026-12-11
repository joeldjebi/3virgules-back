# 3virgules — back

API de 3virgules : projets du portfolio (avec images), formulaire de contact, liste d'attente et console d'administration.
NestJS + TypeORM + PostgreSQL. Le site public et la console d'admin sont dans le dépôt
[3virgules](https://github.com/joeldjebi/3virgules).

## Démarrer en local

Prérequis : Node 22+ et PostgreSQL.

```bash
npm install
createdb troisvirgules
cp .env.example .env
```

Dans `.env`, renseigne :

- `ADMIN_EMAIL` : l'e-mail de connexion à la console ;
- `ADMIN_PASSWORD_HASH` : généré avec `npm run hash-password -- "ton mot de passe"` ;
- `JWT_SECRET` : généré avec `openssl rand -base64 48`.

```bash
npm run start:dev   # http://localhost:3000/api
npm test
npm run build && npm run start:prod
npm run build && npm run seed   # crée ou met à jour VITE et PerformX (src/seed.ts) ; leurs médias doivent être dans uploads/
```

Les images envoyées depuis la console sont rangées dans `uploads/` (ou `UPLOADS_DIR`) et servies
sur `/uploads/…`. Formats acceptés : JPEG, PNG, WebP, AVIF, GIF, 10 Mo maximum. Le nom du fichier
est tiré au hasard et son extension vient du format, jamais du nom envoyé.

## Routes

Publiques (limitées en nombre d'appels par IP) :

- `GET /api/health`
- `GET /api/projects` : projets publiés, dans l'ordre choisi dans la console ;
- `POST /api/waitlist` `{ email, name? }` : inscription (les doublons sont ignorés) ;
- `POST /api/contact` `{ name, email, message }` : message de contact ;
- `POST /api/auth/login` `{ email, password }` : renvoie un jeton valable 8 heures.

Console d'admin (en-tête `Authorization: Bearer <jeton>` obligatoire) :

- `GET /api/admin/stats`
- `GET|POST /api/admin/projects` · `GET|PATCH|DELETE /api/admin/projects/:id` · `POST /api/admin/projects/reorder` `{ ids }`
- `POST /api/admin/uploads` (image) · `POST /api/admin/uploads/video` (MP4, WebM, MOV, 300 Mo maximum) : multipart, champ `file`, renvoie `{ url }`
- `GET /api/admin/waitlist?page=&pageSize=&search=` · `GET /api/admin/waitlist/export` (CSV) · `DELETE /api/admin/waitlist/:id`
- `GET /api/admin/messages?page=&pageSize=&unread=` · `PATCH /api/admin/messages/:id` `{ read }` · `DELETE /api/admin/messages/:id`

Les formulaires publics contiennent un champ invisible (`website`) : s'il est rempli, c'est un
robot, et l'envoi est ignoré sans le signaler.

## Avant la mise en ligne

- [ ] `DB_SYNC=false` et migrations TypeORM.
- [ ] `CORS_ORIGINS` avec les vraies adresses du site et de la console.
- [ ] Un vrai mot de passe admin et un `JWT_SECRET` propre à la production.
- [ ] HTTPS devant l'API.
- [ ] Stockage durable des images (`UPLOADS_DIR` sur un disque sauvegardé, ou un stockage objet type S3).
