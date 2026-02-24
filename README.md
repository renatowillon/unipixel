# uniPixel

SaaS de compartilhamento de fotos com busca facial por selfie, pronto para evoluir para modelo multi-tenant comercial.

## Stack

- Next.js (App Router) + TypeScript
- PostgreSQL + Prisma
- Supabase Storage
- JWT em cookie httpOnly
- Zod para validação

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
middleware.ts
```

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste os valores.

Prisma com Supabase:

- `DATABASE_URL`: URL do **pooler** (`:6543`) para runtime da aplicação.
- `DIRECT_URL`: URL direta (`db.<project-ref>.supabase.co:5432`) para migrations.

## Supabase: tabelas + bucket + RLS

A migration com criação de tabelas, bucket e policies está em:

- `supabase/migrations/20260223_000001_unipixel_rls.sql`
- `supabase/migrations/20260223_000002_storage_bucket_unipixel_album.sql`

Você pode aplicar de duas formas:

```bash
# via Supabase CLI (projeto linkado)
supabase db push
```

Ou executar o SQL completo no **SQL Editor** do painel Supabase.

Formato de storage key esperado pelas policies:

- `${albumId}/${photoId}.jpg` (dentro do bucket `unipixel_album`)

Bucket esperado:

- `unipixel_album`

Ajuste fino da busca facial:

- `FACE_SIMILARITY_THRESHOLD`: corte mínimo absoluto (recomendado entre `0.58` e `0.70`).
- `FACE_MAX_SCORE_GAP_FROM_BEST`: mantém apenas resultados próximos do melhor score (recomendado `0.03` a `0.06`).

## Motor de Reconhecimento (Local ou CompreFace)

O projeto suporta dois motores:

- `FACE_ENGINE=local`: usa `@vladmandic/face-api` no backend (sem API externa).
- `FACE_ENGINE=compreface`: usa API do CompreFace (`/api/v1/detection/detect` + plugin `calculator`).

Para CompreFace:

1. Suba o CompreFace via Docker (projeto oficial):
   - https://github.com/exadel-inc/CompreFace
2. Crie a chave da API de Detection no painel do CompreFace.
3. Configure no `.env`:
   - `FACE_ENGINE="compreface"`
   - `COMPREFACE_URL="http://localhost:8000"` (ou URL do seu servidor)
   - `COMPREFACE_DETECTION_API_KEY="<sua-chave>"`

Guia rapido detalhado:

- `docs/compreface-setup.md`

Importante para upload server-side:

- `SUPABASE_SERVICE_ROLE_KEY` deve ser a chave secreta/service-role do projeto.
- Não use chave `sb_publishable_...` nesta variável, pois ela respeita RLS e bloqueia upload no backend.

## Rodando localmente

```bash
npm install
docker compose up -d
npx prisma migrate dev --name init
npm run dev
```

Quando atualizar o reconhecimento para versão multi-rosto por foto, execute:

```bash
# pare o servidor dev antes
npx prisma generate
npx prisma migrate dev --name multi-face-embeddings
```

## Fluxos disponíveis

- Registro, login, logout e `me`
- CRUD básico de álbuns no admin
- Upload de imagens para Supabase Storage
- Geração de embedding por imagem (MVP)
- Busca por selfie com similaridade cosseno
- Rate limit na rota pública de busca

## Observação MVP de reconhecimento facial

O projeto usa `@vladmandic/face-api` no backend para gerar embeddings faciais reais.
Os modelos são carregados automaticamente de `node_modules/@vladmandic/face-api/model`.
O pipeline usa detecção com fallback (`TinyFaceDetector` + `SsdMobilenetv1`) e embedding robusto com espelhamento para melhorar casos com óculos e variação de pose.

Antes de usar upload/busca facial, coloque os modelos em:

- `models/face-api/tinyFaceDetector_model-weights_manifest.json`
- `models/face-api/tinyFaceDetector_model-shard1`
- `models/face-api/face_landmark_68_model-weights_manifest.json`
- `models/face-api/face_landmark_68_model-shard1`
- `models/face-api/face_recognition_model-weights_manifest.json`
- `models/face-api/face_recognition_model-shard1`
- `models/face-api/face_recognition_model-shard2`

Sem esses arquivos, o reconhecimento facial não consegue inicializar os modelos.

## Rotas de API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/admin/albums`
- `POST /api/admin/albums`
- `DELETE /api/admin/albums/:albumId`
- `POST /api/admin/albums/:albumId/upload`
- `GET /api/public/albums/:slug`
- `POST /api/public/albums/:slug/search`
- `POST /api/admin/albums/:albumId/reindex-face`
