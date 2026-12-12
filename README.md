# Link na bio · lucascerattors.github.io

Página de links do Lucas Ceratto Dagnese para a bio do Instagram. HTML, CSS e JS puros: sem framework, sem build, sem rastreador, cookie, CDN ou fonte de fora.

Visual: Figma `1wOxari6gGACTGkYguaRTE`, seção "Telas oficiais · Prancha (12/12/2026)".

## Arquivos

| Arquivo | O que é |
|---|---|
| `links.json` | **todos os textos e links** (é o único que você precisa mexer no dia a dia) |
| `index.html` | estrutura da página e prévia de link (Open Graph) |
| `estilo.css` | cores dos dois temas, layout de celular e de desktop |
| `app.js` | monta a página a partir do `links.json`, tema, A− / A+, copiar Pix |
| `icones.js` | ícones em SVG (exportados do Figma) |
| `foto.jpg` | foto do topo e da prévia de link |
| `fonts/` | Anton, Satoshi e IBM Plex Mono, com as licenças |
| `antiga/` | a página antiga (Astro), guardada como estava |

## Trocar um link

1. Abra `links.json` e ache o item (ex.: `"titulo": "Glau"`).
2. Troque o valor de `"url"` pelo endereço completo, com `https://`.
3. Sem endereço ainda? Use `"TROCAR"`: o item aparece com "em breve" e não abre nada. O selo "EM BREVE" do cartão some sozinho quando todos os itens do cartão tiverem endereço.
4. Chave Pix: `"pix": { "chave": "..." }`. WhatsApp: em `atalhos`, `https://wa.me/55DDDNUMERO` (só números).
5. Confira se o JSON continua válido: `python3 -m json.tool links.json`.

## Trocar a foto

Substitua `foto.jpg` por outra **quadrada** (de 192 a 640 px de lado), com o mesmo nome. Ela aparece redonda no topo e é a imagem da prévia quando o link é compartilhado.

## Testar no computador e no celular

Abrir o `index.html` direto do disco não carrega o `links.json`; use um servidor:

```bash
python3 -m http.server 8000 --bind 0.0.0.0
```

No PC: http://localhost:8000. No celular (mesma rede Wi-Fi): `http://IP-DO-PC:8000` (o IP sai em `ip -4 -br addr`). Pela rede local o navegador não libera a área de transferência moderna; o botão COPIAR usa um método alternativo e, se mesmo assim falhar, mostra a chave na tela.

## Depois de mudar CSS ou JS

O GitHub Pages deixa o navegador guardar os arquivos por até 10 minutos. Ao mudar `estilo.css`, `app.js` ou `icones.js`, aumente o número em `?v=` nas linhas que carregam esses arquivos no `index.html` (e o do CSS no `404.html`). Assim quem já abriu a página recebe a versão nova logo. O `links.json` não precisa disso: ele é sempre buscado de novo.

## Publicar no GitHub Pages

Repositório `LucasCerattoRS/LucasCerattoRS.github.io` (o nome precisa ser exatamente esse para o endereço ser `lucascerattors.github.io`).

```bash
gh repo create LucasCerattoRS/LucasCerattoRS.github.io --public --source . --push
```

Depois, no GitHub: Settings → Pages → Source "Deploy from a branch", branch `main`, pasta `/ (root)`. Em um ou dois minutos a página fica em https://lucascerattors.github.io. Para atualizar: editar, `git commit`, `git push`.
