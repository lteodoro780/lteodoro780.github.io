# L0·NOC V5 — Luis O. Florencio

[Portfólio](https://lteodoro780.github.io/) · [Rede](https://lteodoro780.github.io/#rede) · [Recrutador](https://lteodoro780.github.io/#recrutador)

A apresentação começa ao abrir o globo. São nove etapas de 10,5 segundos, em ciclo contínuo. Depois de Contato, a apresentação volta ao início. Arraste para girar, use as setas para navegar ou escolha um marcador para ver uma imagem. O botão entre as setas pausa e retoma a apresentação e o globo. A preferência por movimento reduzido é respeitada. No terminal, use `projects --list` para ver os projetos e `open cftv` para abrir a ficha do Mapa CFTV.

## Publicação

O GitHub Pages serve a raiz da branch main. Edite os arquivos em `frontend/public/`. A versão anterior em React foi removida e continua no histórico do Git. A V5 usa HTML, CSS e JavaScript e inclui as fontes localmente.

- A página inicial usa `index.html`, `site.css` e `static/js/`.
- `tour.js` controla o globo, as prévias e a reprodução. O mapa em `land.js` usa [Natural Earth](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson).
- `network.js` e `main.noc-v5.js` controlam a topologia, as janelas e o terminal. Os dados do perfil estão em `profile.js`.
- Os estudos de caso ficam em `casos/`. A ficha do Mapa CFTV também oferece uma [demo independente](https://lteodoro780.github.io/demos/mapa-cftv/) com nove câmeras fictícias.

Com Node.js 22 e Python 3, gere e valide a cópia publicada a partir da raiz.

```sh
./scripts/build-publicar.sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Em outro terminal, com o servidor ativo, teste a versão de desktop e celular.

```sh
npm install --no-save --no-package-lock playwright@1.55.0
npx playwright install chromium
node tests/portfolio-smoke.mjs
```

Confira o diff da fonte e da raiz, abra um pull request e aguarde os testes antes de mesclar. Para consultar o estado anterior à V5, abra a tag [arquivo/pre-noc-v5-915c277](https://github.com/lteodoro780/lteodoro780.github.io/tree/arquivo/pre-noc-v5-915c277).

## Histórico

Os arquivos da V2, da integração React e das experiências V6 e V7 registram etapas anteriores. O [guia do frontend](frontend/README.md) identifica a fonte atual e o [CI](.github/workflows/ci.yml) descreve os testes de publicação.
