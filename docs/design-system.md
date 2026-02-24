# uniPixel Design System

## Tokens de Cor

### Light

- `--bg-main: #FFFFFF`
- `--bg-secondary: #F8FAFC`
- `--primary: #2563EB`
- `--primary-hover: #1D4ED8`
- `--primary-soft: #EFF6FF`
- `--text-primary: #0F172A`
- `--text-secondary: #475569`
- `--border-color: #E2E8F0`

### Dark

- `--bg-main: #0B1220`
- `--bg-secondary: #111827`
- `--primary: #3B82F6`
- `--primary-hover: #2563EB`
- `--text-primary: #F8FAFC`
- `--text-secondary: #CBD5E1`
- `--border-color: #1F2937`

## Tipografia

- Fonte principal: `Geist Sans`
- Escala:
  - `display`: 56/64
  - `h1`: 36/44
  - `h2`: 24/32
  - `body`: 14/22
  - `caption`: 12/16

## Hierarquia Visual

- Primário: títulos fortes + CTA azul.
- Secundário: texto explicativo com contraste médio.
- Terciário: metadados em `text-secondary`.

## Componentes Base

- `Button`: primary, secondary, ghost, danger
- `FloatingInput` / `FloatingTextarea`
- `Modal`
- `Dropdown`
- `ToastProvider` + `useToast`
- `Tabs`
- `Card`
- `UploadDropzone`
- `Avatar`
- `Badge`
- `ThemeToggle`

## Layout

- Grid mobile-first.
- Sidebar fixa em desktop e colapsável em mobile.
- Espaçamento base: 4/8/12/16/24/32.
- Cards com borda suave + sombra discreta.

## Motion

- Duração padrão: `200ms`
- Curva: `ease-out`
- Uso:
  - Hover de cards e botões
  - Entrada de modais e toasts
  - Mudança de estado de tabs/dropdowns
