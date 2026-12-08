# Stickers by Arinha Melo (FotoViagem)

Editor de fotografias com stickers PNG. A foto fica no navegador; os stickers vêm de uma biblioteca organizada por categorias, gerenciada em um painel administrativo (`#admin`).

## Arquitetura

- `worker.js`: Cloudflare Worker. Serve a interface (constante `APP_HTML`) e a API (`/api/*`).
- `index.html`: fonte legível da interface. Depois de editar, rode `node scripts/sync-html.mjs` para copiá-la para `APP_HTML` em `worker.js` (o Worker não serve o arquivo direto).
- Cloudflare KV `STICKERS`: lista de categorias (inclui hash da senha das categorias protegidas).
- Cloudflare R2 `STICKERS_FILES`: arquivos PNG, organizados em `<id-da-categoria>/<arquivo>.png`.
- Secret `ADMIN_PASSWORD`: senha do painel administrativo.

## Painel administrativo (`#admin`)

Lista de categorias à esquerda e detalhes à direita. Por categoria: mostrar/ocultar no editor (a chave), renomear, definir/trocar/remover senha, enviar e excluir stickers (arrastando PNGs), excluir a categoria e mudar a ordem. Categorias ocultas ficam guardadas, mas somem do editor e seus arquivos deixam de ser servidos ao público. Senhas de categoria usam PBKDF2 com sal (as antigas, em SHA-256, continuam valendo até serem trocadas).

## GIFs animados e exportação em MP4

O admin aceita PNG e GIF (até 8 MB). GIFs são guardados sem recorte, como `.gif`. Se a foto tiver ao menos um GIF, o botão de salvar vira "Salvar vídeo MP4": o navegador decodifica os quadros (gifuct-js), compõe foto + stickers quadro a quadro e codifica H.264 com WebCodecs (mp4-muxer). Nada é enviado ao servidor. A resolução da foto é mantida (até 4096 px no lado maior; se o aparelho não suportar, reduz o mínimo necessário e avisa). Loop de pelo menos 6 s, 30 fps. Sem GIF, continua saindo PNG na resolução original. No celular, o vídeo é entregue pela folha de compartilhamento ("Salvar vídeo"). As duas bibliotecas são carregadas sob demanda do jsDelivr, em versão fixa.

## Carregamento

Ao abrir o site, o navegador busca só a lista de categorias (`/api/library?view=categories`) e, em segundo plano, já carrega os stickers das categorias abertas. Ao escolher uma categoria, os stickers aparecem na hora. Categorias protegidas só carregam após informar a senha.

## Desenvolvimento e publicação

- `npx wrangler dev`
- `npx wrangler deploy`

Atenção: `wrangler deploy` aplica os bindings de `wrangler.jsonc`; confira se eles correspondem aos usados no painel da Cloudflare.

## SVG vetorial

O admin aceita SVG (até 1 MB cada) além de PNG e GIF. O servidor recusa SVG com script, eventos, ENTITY ou links externos, e
acrescenta width/height a partir do viewBox quando faltam. No editor o SVG funciona como PNG (a imagem final continua PNG).
No Illustrator: exportar SVG 1.1 com "Atributos de apresentação", texto em contornos e sem imagens embutidas.

## Editor novo (`/`) e editor clássico (`/classico`)

A página inicial é o editor novo (`editor.html`, constante `EDITOR_HTML`): o mesmo editor aceita foto ou vídeo e identifica o tipo pelo arquivo escolhido. O editor clássico (`index.html`, constante `APP_HTML`) continua em `/classico`, com o painel administrativo (`/classico#admin`; abrir `/#admin` redireciona para lá) e o suporte a GIFs animados em fotos. Depois de editar qualquer um dos dois, rode `node scripts/sync-html.mjs`.

Tudo fica no navegador. A prévia desenha a foto ou o vídeo (num `<video>`) em um canvas, com efeitos, overlays, rodapé em degradê (cores prontas, seletor de cor e conta-gotas), texto e stickers da biblioteca (arrastar, redimensionar, girar, opacidade). Texto e stickers são desenhados no canvas, então prévia e arquivo final saem iguais.

- Foto: salva em PNG na resolução original (até 4096 px no lado maior).
- Vídeo: o Mediabunny (versão fixa, carregado sob demanda do jsDelivr) decodifica o vídeo, compõe cada quadro e gera um MP4 H.264 com o áudio original, em até 1080p e 60 s.
- Texto: 6 fontes (carregadas do jsDelivr via @fontsource, versão fixa), negrito, itálico, alinhamento, tamanho, cor, contorno, sombra e fundo.
- Stickers GIF ficam parados no editor novo; para GIF animado em foto use o clássico.

As definições de efeitos (`FX`), overlays (`OV`) e rodapé (`FT`) em `editor.html` são uma cópia das de `index.html`; ao criar um efeito ou overlay novo, atualize os dois arquivos.
