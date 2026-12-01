# API visual v1.0
Módulos ES independentes de DOM e salvamento: palette (paletas e padrão), geometry (poses e tempos), appearance (máscaras de personalização), tools (poses, encaixes, oclusão e efeitos), renderer (composição).
`drawSprite(ctx, dir, action, frame, opts)` renderiza um sprite 32 × 40; âncora 16,36. Fornecer contexto Canvas 2D e opções completas a partir de DEFAULT_STATE. A direção usa down/up/left/right. A ação usa idle/walk/run ou chave TOOL_SPECS. Os parâmetros são somente visuais. A camada lab.mjs e lab.css pertence à demonstração, não à API do jogo.
Verificações: `node tests/v1.0-regression.mjs`; após instalar Playwright 1.51.1 e Chromium, `node tests/v1.0-browser.mjs`.
A v0.9.4 permanece referência congelada. Não integrar automaticamente no jogo oficial.
