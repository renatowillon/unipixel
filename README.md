# uniPixel

SaaS de compartilhamento de fotos com busca facial por selfie.

## Stack atual

- Next.js (App Router) + TypeScript
- PostgreSQL + Prisma
- Supabase Storage
- JWT em cookie `httpOnly`
- Zod para validacao
- Reconhecimento facial local com `@vladmandic/face-api` (backend Node + WASM)

## Estrutura

```txt
src/
  app/
    (auth)/
    (admin)/
    (public)/
    api/
  components/
  services/
  repositories/
  lib/
  types/
prisma/
supabase/
middleware.ts
```

## Variaveis de ambiente

Copie `.env.example` para `.env` e ajuste os valores.

Obrigatorias:

- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_SECRET`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_BUCKET`

Face API local:

- `FACE_ENGINE="local"`
- `FACE_CLUSTER_THRESHOLD`
- `FACE_SEARCH_THRESHOLD`
- `FACE_MAX_SCORE_GAP_FROM_BEST`
- `FACE_MIN_DETECTION_CONFIDENCE`
- `FACE_MIN_SIZE_PX`

Rate limit:

- `RATE_LIMIT_WINDOW_SECONDS`
- `RATE_LIMIT_MAX_REQUESTS`

## Modelos face-api

Antes de usar upload e busca facial, inclua os modelos em `models/face-api`.

Arquivos esperados:

- `ssd_mobilenetv1_model-weights_manifest.json` + shards `.bin`
- `tiny_face_detector_model-weights_manifest.json` + shards `.bin`
- `face_landmark_68_model-weights_manifest.json` + shards `.bin`
- `face_recognition_model-weights_manifest.json` + shards `.bin`

## Supabase

Migrations de tabelas e bucket/RLS:

- `supabase/migrations/20260223_000001_unipixel_rls.sql`
- `supabase/migrations/20260223_000002_storage_bucket_unipixel_album.sql`

## Rodando localmente

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

## Fluxos disponiveis

- Registro, login, logout e `me`
- CRUD de albuns no admin
- Upload de imagens para Supabase Storage
- Indexacao facial por evento/album
- Busca por selfie no album publico
- Reindexacao facial por album

## Rotas de API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/admin/albums`
- `POST /api/admin/albums`
- `DELETE /api/admin/albums/:albumId`
- `PATCH /api/admin/albums/:albumId` (definir capa por foto)
- `POST /api/admin/albums/:albumId/upload`
- `POST /api/admin/albums/:albumId/reindex-face`
- `DELETE /api/admin/photos/:photoId`
- `GET /api/public/albums/:slug`
- `POST /api/public/albums/:slug/search`
