# 🟣 uniPixel — Contexto Arquitetural do Projeto

## 📌 Visão do Produto

uniPixel é um SaaS de compartilhamento de fotos com reconhecimento facial,
voltado para fotógrafos, organizadores de eventos e projetos sociais.

Referencia Principal: https://pixeva.co/
Referencia Secundarias: https://banlek.com/


O sistema permite:

- Upload massivo de fotos
- Criação de álbuns públicos
- Busca inteligente por reconhecimento facial via selfie
- Download gratuito das fotos encontradas

O MVP deve ser construído como base para um SaaS comercial escalável.

---

# 🎯 Objetivo Arquitetural

Este projeto NÃO é um protótipo descartável.
Ele deve ser estruturado como:

- Multi-tenant ready
- Escalável horizontalmente
- Seguro
- Modular
- Evolutivo para modelo pago

Evitar código acoplado, lógica duplicada ou soluções temporárias.

---

# 🏗️ Stack Oficial

Frontend:
- Next.js (App Router)
- Server Components + Client Components bem definidos
- TypeScript obrigatório

Backend:
- Route Handlers (Next.js)
- Serviços desacoplados da camada HTTP
- Arquitetura em camadas (Controller → Service → Repository)

Banco:
- PostgreSQL
- Prisma ORM

Storage:
- Supabase Storage

Autenticação:
- JWT via httpOnly cookies
- Middleware de proteção por role

Reconhecimento Facial (MVP):
- face-api.js ou DeepFace
- Sistema baseado em embeddings vetoriais

---

# 🧠 Conceitos Fundamentais

## 1️⃣ Multi-Tenant Ready

Embora no MVP não haja múltiplas organizações,
a estrutura deve permitir futuramente:

- Organização
- Planos por organização
- Limite de armazenamento por tenant

Evitar lógica acoplada a único administrador global.

---

## 2️⃣ Separação de Responsabilidades

Estrutura obrigatória:
/app
/(auth)
/(admin)
/(public)

/components
/services
/repositories
/lib
/middleware
/types


Regra:

- Route Handlers NÃO podem conter regra de negócio.
- Lógica deve estar em services.
- Services não devem depender de Next.js diretamente.
- Repository encapsula Prisma.

---

## 3️⃣ Modelagem Base (Prisma)

### User
- id
- nome
- email (unique)
- passwordHash
- role (USER | ADMIN)
- createdAt

### Album
- id
- titulo
- descricao
- slug (unique)
- createdBy
- createdAt

### Photo
- id
- albumId
- url
- storageKey
- createdAt

### FaceEmbedding
- id
- photoId
- embedding (float[])
- createdAt

Preparar modelagem para futura tabela:

### Organization (futuro)
### SubscriptionPlan (futuro)

---

# 📸 Fluxo de Upload

Quando ADMIN fizer upload:

1. Receber arquivos
2. Validar tipo e tamanho
3. Enviar para Supabase Storage
4. Criar registro Photo
5. Detectar rosto
6. Gerar embedding
7. Persistir FaceEmbedding

Processamento pesado deve ser isolado em um serviço dedicado.

---

# 🔎 Fluxo de Busca Facial

1. Usuário envia selfie
2. Sistema gera embedding
3. Busca embeddings do álbum
4. Calcula similaridade (Cosine)
5. Retorna fotos com score > threshold

Threshold deve ser configurável via variável de ambiente.

Embeddings nunca devem ser retornados ao client.

---

# 🔐 Segurança

- Hash de senha com bcrypt
- JWT com expiração
- Cookies httpOnly + secure
- Rate limit nas rotas de busca facial
- Validação com Zod
- Sanitização de uploads

Nunca confiar em dados vindos do client.

---

# 🎨 UI / UX

Admin Dashboard:
- Lista de álbuns
- Criar / Excluir álbum
- Upload drag-and-drop
- Grid de fotos

Public Album:
- Grid otimizado (lazy loading)
- Upload de selfie
- Feedback visual de processamento
- Download individual ou múltiplo

Componentização obrigatória.
Nenhuma página deve conter lógica pesada.

---

# 📦 Estratégia de Escalabilidade

## Armazenamento
- Supabase Storage com estrutura:
  /albums/{albumId}/{photoId}.jpg

## Performance
- Lazy loading de imagens
- Paginação ou infinite scroll
- Indexação por albumId

## Futuro
- Migrar embeddings para banco vetorial (pgvector)
- Worker assíncrono para processamento facial
- CDN dedicada

---

# 🚀 Evolução Comercial

Preparar arquitetura para:

- Planos Free / Pro
- Limite de fotos por álbum
- Cobrança por armazenamento
- White-label
- Custom domain por cliente

Evitar decisões que impeçam monetização futura.

---

# 📏 Regras de Qualidade

- Código limpo
- TypeScript estrito
- ESLint configurado
- Services testáveis
- Nenhum código mockado
- Nenhuma lógica no frontend que deveria estar no backend

---

# 🧩 Filosofia do Projeto

uniPixel deve ser:

- Simples na experiência
- Robusto internamente
- Preparado para crescer
- Estruturado como produto real

Não construir apenas para funcionar.
Construir para evoluir.