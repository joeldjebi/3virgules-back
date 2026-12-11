# 3virgules — back

API de 3virgules : liste d'attente, formulaire de contact et console d'administration.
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
```

## Routes

Publiques (limitées en nombre d'appels par IP) :

- `GET /api/health`
- `POST /api/waitlist` `{ email, name? }` : inscription (les doublons sont ignorés) ;
- `POST /api/contact` `{ name, email, message }` : message de contact ;
- `POST /api/auth/login` `{ email, password }` : renvoie un jeton valable 8 heures.

Console d'admin (en-tête `Authorization: Bearer <jeton>` obligatoire) :

- `GET /api/admin/stats`
- `GET /api/admin/waitlist?page=&pageSize=&search=` · `GET /api/admin/waitlist/export` (CSV) · `DELETE /api/admin/waitlist/:id`
- `GET /api/admin/messages?page=&pageSize=&unread=` · `PATCH /api/admin/messages/:id` `{ read }` · `DELETE /api/admin/messages/:id`

Les formulaires publics contiennent un champ invisible (`website`) : s'il est rempli, c'est un
robot, et l'envoi est ignoré sans le signaler.

## Avant la mise en ligne

- [ ] `DB_SYNC=false` et migrations TypeORM.
- [ ] `CORS_ORIGINS` avec les vraies adresses du site et de la console.
- [ ] Un vrai mot de passe admin et un `JWT_SECRET` propre à la production.
- [ ] HTTPS devant l'API.
