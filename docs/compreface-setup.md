# CompreFace Setup (uniPixel)

Este projeto ja suporta CompreFace no backend via `FACE_ENGINE=compreface`.

## 1) Subir o CompreFace (Docker)

Se voce baixou o zip oficial (ex.: `CompreFace_1.2.0.zip`), extraia e rode no diretorio do CompreFace:

```bash
docker compose up -d
```

Servicos esperados:
- UI/Painel: `http://localhost:8000`
- API base: `http://localhost:8000/api/v1`

## 2) Criar chave da API no painel

1. Acesse `http://localhost:8000`
2. Crie um app de **Detection**
3. Copie a **API Key** desse app

## 3) Configurar `.env` do uniPixel

No `uniPixel/.env`:

```env
FACE_ENGINE="compreface"
COMPREFACE_URL="http://localhost:8000"
COMPREFACE_DETECTION_API_KEY="<SUA_DETECTION_API_KEY>"
COMPREFACE_DET_PROB_THRESHOLD="0.7"
```

Observacoes:
- A chave deve ser de **Detection**.
- Se `FACE_ENGINE=compreface` e a chave estiver vazia, o app falha ao iniciar (intencional).

## 4) Reiniciar app

```bash
npm run dev
```

## 5) Validar no fluxo do produto

1. Upload de fotos em um album
2. Buscar por selfie no album publico

Se CompreFace estiver offline, o upload/busca retorna erro da API de face.
