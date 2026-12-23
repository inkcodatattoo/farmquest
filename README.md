# FarmQuest

Prévia do mapa clicável com React, TypeScript e Vite. A arte de referência está em public/background.webp. As áreas de clique são definidas em src/map.ts numa base de 1254 × 1254 e acompanham a escala da imagem.

## Rodar no Windows

Abra o Docker Desktop. No Git Bash, entre na pasta deste arquivo e rode:

```bash
docker compose up --build
```

Abra http://localhost:5173 e clique em **Abrir em pop-up**. Experimente os atalhos, o deque e as duas fileiras de canteiros bloqueados. Cada área mostra um painel simples. Para desligar, use Ctrl+C.

Sem Docker, use Node.js 22 com `npm ci` e `npm run dev`.

## Escopo

A arte da prévia é a composição original completa. Os pontos clicáveis são uma camada separada. A montagem com sprites separados, os estados dinâmicos e o gameplay entram nas próximas versões. O pop-up de teste pode coexistir com a aba principal.

Para versionar no GitHub, inicialize um repositório com `git init` e conecte-o a um repositório seu quando estiver pronto.

## Teste de desbloqueio

Na barra superior, escolha 10, 11, 15 ou 20 canteiros livres. O estado muda na hora, inclusive no pop-up. Volte a 10 para restaurar o visual inicial. É um controle de demonstração por janela, sem vínculo com nível ou progresso salvo. O terreno limpo vem de public/terreno.png. As peças com cadeado reutilizam recortes da arte aprovada.
