/* Mapa CFTV — demonstração para navegador.
 * Recriação com dados fictícios: sem servidor, sem tiles de terceiros, sem câmeras reais.
 * As alterações ficam só na memória desta aba. */
(function () {
  "use strict";

  const D = window.DEMO_DATA;
  const LAT_M = 110540;
  const LON_M = 111320 * Math.cos((D.origin.lat * Math.PI) / 180);
  const toLL = ([x, y]) => [D.origin.lon + x / LON_M, D.origin.lat + y / LAT_M];
  const toXY = ({ lng, lat }) => [(lng - D.origin.lon) * LON_M, (lat - D.origin.lat) * LAT_M];
  const campus = criarCampus(D, toLL);
  const $ = (id) => document.getElementById(id);

  const STATUS = {
    operacional: { nome: "Operacional", cor: "#22c55e" },
    manutencao: { nome: "Manutenção", cor: "#f59e0b" },
    offline: { nome: "Offline", cor: "#ef4444" },
    desativada: { nome: "Desativada", cor: "#9ca3af" },
  };
  const PERFIS = {
    operador: { nome: "operador", edita: false, auditoria: false },
    editor: { nome: "editor", edita: true, auditoria: false },
    admin: { nome: "admin", edita: true, auditoria: true },
  };
  const PALETAS = {
    escuro: { fundo: "#14161b", quadra: "#181b21", lote: "#262a31", ext: "#3a3e46", via: "#2b2f37", verde: "#1b2620", agua: "#1d3550", estac: "#1f2229", campus: "#17191f", muro: "#3f4652" },
    claro: { fundo: "#f2f1ee", quadra: "#d8d7cf", lote: "#dddbd6", ext: "#d6d9e0", via: "#aaa9a6", verde: "#dce8d6", agua: "#a9cdea", estac: "#e6e4e0", campus: "#efeeea", muro: "#b9bec8" },
    satelite: { fundo: "#2c3524", quadra: "#363f2c", lote: "#7d7871", ext: "#8f8a83", via: "#4e4d49", verde: "#29421f", agua: "#1f4256", estac: "#47463f", campus: "#323a28", muro: "#6b6a62" },
  };

  /* ---------- Bairro fictício ao redor do campus ---------- */
  let semente = 7;
  const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const XS = [-260, -175, -92, -14, 152, 344, 425, 508, 590];
  const YS = [-215, -135, -56, -14, 92, 244, 322, 400, 470];
  const CAMPUS_BOX = [-14, -14, 344, 244];
  const lotes = [];
  const quadras = [];
  const parques = [];
  const ruas = [];
  for (let i = 0; i < XS.length - 1; i++) {
    for (let j = 0; j < YS.length - 1; j++) {
      const x0 = XS[i], x1 = XS[i + 1], y0 = YS[j], y1 = YS[j + 1];
      const dentroCampus = x0 >= CAMPUS_BOX[0] && x1 <= CAMPUS_BOX[2] && y0 >= CAMPUS_BOX[1] && y1 <= CAMPUS_BOX[3];
      if (dentroCampus) continue;
      const m = 7, q = [[x0 + m, y0 + m], [x1 - m, y0 + m], [x1 - m, y1 - m], [x0 + m, y1 - m]];
      quadras.push(q);
      if (rnd() < 0.12) { parques.push(q); continue; }
      // 2 a 4 lotes por quadra
      const n = 2 + Math.floor(rnd() * 3);
      const larg = (x1 - x0 - 2 * m), alt = (y1 - y0 - 2 * m);
      for (let k = 0; k < n; k++) {
        const w = larg * (0.22 + rnd() * 0.25), h = alt * (0.25 + rnd() * 0.3);
        const lx = x0 + m + 3 + rnd() * (larg - w - 6), ly = y0 + m + 3 + rnd() * (alt - h - 6);
        const sob = lotes.some((l) => l.box[0] < lx + w + 3 && l.box[2] > lx - 3 && l.box[1] < ly + h + 3 && l.box[3] > ly - 3);
        if (sob) continue;
        lotes.push({ altura: 4 + Math.round(rnd() * (rnd() < 0.2 ? 22 : 9)), box: [lx, ly, lx + w, ly + h], pts: [[lx, ly], [lx + w, ly], [lx + w, ly + h], [lx, ly + h]] });
      }
    }
  }
  XS.forEach((x) => {
    if (x === 152) { ruas.push([[x, YS[0]], [x, CAMPUS_BOX[1]]]); ruas.push([[x, CAMPUS_BOX[3]], [x, YS[YS.length - 1]]]); }
    else ruas.push([[x, YS[0]], [x, YS[YS.length - 1]]]);
  });
  YS.forEach((y) => {
    if (y === 92) { ruas.push([[XS[0], y], [CAMPUS_BOX[0], y]]); ruas.push([[CAMPUS_BOX[2], y], [XS[XS.length - 1], y]]); }
    else ruas.push([[XS[0], y], [XS[XS.length - 1], y]]);
  });

  const todosPredios = D.predios.map((p) => ({ ...p, campus: true })).concat(lotes);
  const ARESTAS = [];
  todosPredios.forEach((p) => {
    for (let i = 0; i < p.pts.length; i++) {
      const a = p.pts[i], b = p.pts[(i + 1) % p.pts.length];
      ARESTAS.push({ a, b, box: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])] });
    }
  });

  /* ---------- Estado ---------- */
  const cameras = D.cameras.map((c) => ({ ...c, recursos: [...c.recursos] }));
  const auditoria = [];
  const marcadores = {};
  let perfil = "admin", modo = "visualizacao", tema = "claro", base = "mapa", tresD = true;
  let selecionada = null, movendo = false, pausado = false, aba = "vivo";
  let mapa = null, plano = null;

  /* ---------- Geometria ---------- */
  function dentro([x, y], pts) {
    let d = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
    }
    return d;
  }
  // Distância até o primeiro prédio na direção do raio (cones não atravessam paredes)
  function raio(c, ang, max, arestas) {
    const dx = Math.sin(ang), dy = Math.cos(ang);
    let t = max;
    for (const e of arestas) {
      const sx = e.b[0] - e.a[0], sy = e.b[1] - e.a[1];
      const den = dx * sy - dy * sx;
      if (Math.abs(den) < 1e-9) continue;
      const qx = e.a[0] - c.x, qy = e.a[1] - c.y;
      const tt = (qx * sy - qy * sx) / den;
      const u = (qx * dy - qy * dx) / den;
      if (tt > 0.05 && u >= 0 && u <= 1 && tt < t) t = tt;
    }
    return t;
  }
  const cacheCones = new Map();
  function visibilidade(c) {
    const chave = [c.x, c.y, c.direcao, c.fov, c.alcance].join("|");
    const k = cacheCones.get(c.id);
    if (k && k.chave === chave) return k.r;
    const perto = ARESTAS.filter((e) => e.box[0] < c.x + c.alcance && e.box[2] > c.x - c.alcance && e.box[1] < c.y + c.alcance && e.box[3] > c.y - c.alcance);
    const n = Math.max(16, Math.ceil(c.fov / 1.5));
    const ini = c.direcao - c.fov / 2;
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = ((ini + (c.fov * i) / n) * Math.PI) / 180;
      r.push({ a, d: raio(c, a, c.alcance, perto) });
    }
    cacheCones.set(c.id, { chave, r });
    return r;
  }
  const pt = (c, a, d) => [c.x + d * Math.sin(a), c.y + d * Math.cos(a)];
  function setor(c, rs, r) { return [[c.x, c.y]].concat(rs.map((q) => pt(c, q.a, Math.min(q.d, r)))); }
  function anel(c, rs, r0, r1) {
    const fora = rs.map((q) => pt(c, q.a, Math.min(q.d, r1)));
    const dent = rs.slice().reverse().map((q) => pt(c, q.a, Math.min(q.d, r0)));
    return fora.concat(dent);
  }

  /* ---------- GeoJSON ---------- */
  const fc = (f) => ({ type: "FeatureCollection", features: f });
  const anelLL = (pts) => { const r = pts.map(toLL); r.push(r[0]); return r; };
  const poly = (pts, p = {}) => ({ type: "Feature", properties: p, geometry: { type: "Polygon", coordinates: [anelLL(pts)] } });
  const linha = (pts, p = {}) => ({ type: "Feature", properties: p, geometry: { type: "LineString", coordinates: pts.map(toLL) } });

  function visiveis() {
    const s = $("setor").value;
    return cameras.filter((c) => !s || c.setor === s);
  }
  function geoCones() {
    const ext = [], b2 = [], b1 = [], cont = [];
    if (!$("c-cones").checked) return { ext: fc(ext), b2: fc(b2), b1: fc(b1), cont: fc(cont) };
    const util = $("c-util").checked;
    visiveis().forEach((c) => {
      if (c.status === "desativada") return;
      const rs = visibilidade(c), u = (c.alcance * c.util) / 100, sel = c.id === selecionada ? 1 : 0;
      if (util) {
        ext.push(poly(anel(c, rs, u, c.alcance)));
        b2.push(poly(anel(c, rs, u * 0.5, u)));
        b1.push(poly(setor(c, rs, u * 0.5)));
      } else {
        b2.push(poly(setor(c, rs, c.alcance)));
      }
      cont.push(poly(setor(c, rs, c.alcance), { sel }));
    });
    return { ext: fc(ext), b2: fc(b2), b1: fc(b1), cont: fc(cont) };
  }
  function geoCegos() {
    const passo = 5, cegos = [];
    const ativas = cameras.filter((c) => c.status === "operacional").map((c) => ({ c, poly: setor(c, visibilidade(c), c.alcance) }));
    let total = 0, ok = 0;
    for (let x = 0; x < 330; x += passo) {
      for (let y = 0; y < 230; y += passo) {
        const p = [x + passo / 2, y + passo / 2];
        if (D.predios.some((b) => dentro(p, b.pts))) continue;
        total++;
        if (ativas.some((a) => Math.hypot(p[0] - a.c.x, p[1] - a.c.y) <= a.c.alcance && dentro(p, a.poly))) ok++;
        else cegos.push(poly([[x, y], [x + passo, y], [x + passo, y + passo], [x, y + passo]]));
      }
    }
    return { geo: fc(cegos), pct: Math.round((ok / total) * 100), n: ativas.length };
  }

  /* ---------- Mapa ---------- */
  function estilo() {
    const p = PALETAS[base === "satelite" ? "satelite" : tema];
    const predios = fc(todosPredios.map((b) => poly(b.pts, { h: b.altura, campus: b.campus ? 1 : 0 })));
    return {
      version: 8,
      sources: {
        quadras: { type: "geojson", data: fc(quadras.map((q) => poly(q))) },
        parques: { type: "geojson", data: fc(parques.map((q) => poly(q)).concat(D.verdes.map((v) => poly(v)))) },
        campus: { type: "geojson", data: fc([poly(D.campus)]) },
        estac: { type: "geojson", data: fc(D.estacionamentos.map((v) => poly(v))) },
        agua: { type: "geojson", data: fc(D.agua.map((v) => poly(v))) },
        ruas: { type: "geojson", data: fc(ruas.map((r) => linha(r, { w: 14 })).concat(D.vias.map((v) => linha(v.pts, { w: v.largura })))) },
        predios: { type: "geojson", data: predios },
        cegos: { type: "geojson", data: fc([]) },
        ext: { type: "geojson", data: fc([]) },
        b2: { type: "geojson", data: fc([]) },
        b1: { type: "geojson", data: fc([]) },
        cont: { type: "geojson", data: fc([]) },
      },
      layers: [
        { id: "fundo", type: "background", paint: { "background-color": p.fundo } },
        { id: "quadras", type: "fill", source: "quadras", paint: { "fill-color": p.quadra } },
        { id: "campus", type: "fill", source: "campus", paint: { "fill-color": p.campus } },
        { id: "parques", type: "fill", source: "parques", paint: { "fill-color": p.verde } },
        { id: "estac", type: "fill", source: "estac", paint: { "fill-color": p.estac } },
        { id: "agua", type: "fill", source: "agua", paint: { "fill-color": p.agua } },
        { id: "ruas", type: "line", source: "ruas", layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": p.via, "line-width": ["interpolate", ["exponential", 2], ["zoom"], 12, ["*", ["get", "w"], 4096 / 156543], 22, ["*", ["get", "w"], 4194304 / 156543]] } },
        { id: "muro", type: "line", source: "campus", paint: { "line-color": p.muro, "line-width": 1.5, "line-dasharray": [3, 2] } },
        { id: "predios", type: "fill", source: "predios", paint: { "fill-color": p.lote, "fill-outline-color": p.ext } },
        { id: "cegos", type: "fill", source: "cegos", paint: { "fill-color": "#dc2626", "fill-opacity": 0.32, "fill-antialias": false } },
        { id: "ext", type: "fill", source: "ext", paint: { "fill-color": "#ef7e39", "fill-opacity": 0.31 } },
        { id: "b2", type: "fill", source: "b2", paint: { "fill-color": "#f59e0b", "fill-opacity": 0.5 } },
        { id: "b1", type: "fill", source: "b1", paint: { "fill-color": "#fcd34d", "fill-opacity": 0.28 } },
        { id: "cont", type: "line", source: "cont", paint: { "line-color": ["case", ["==", ["get", "sel"], 1], "#64fff0", "#ffc13b"], "line-width": ["case", ["==", ["get", "sel"], 1], 2.5, 1], "line-opacity": 0.75 } },
        { id: "predios-3d", type: "fill-extrusion", source: "predios", filter: ["==", ["get", "campus"], 0], layout: { visibility: tresD ? "visible" : "none" },
          paint: { "fill-extrusion-color": p.lote, "fill-extrusion-height": ["get", "h"], "fill-extrusion-opacity": 0.92 } },
      ],
    };
  }
  function pintar() {
    campus.pintar(mapa, tema, base);
    if (plano) return atualizar();
    const p = PALETAS[base === "satelite" ? "satelite" : tema];
    const set = (l, k, v) => mapa.setPaintProperty(l, k, v);
    set("fundo", "background-color", p.fundo); set("quadras", "fill-color", p.quadra); set("campus", "fill-color", p.campus);
    set("parques", "fill-color", p.verde); set("estac", "fill-color", p.estac); set("agua", "fill-color", p.agua);
    set("ruas", "line-color", p.via); set("muro", "line-color", p.muro);
    set("predios", "fill-color", p.lote); set("predios", "fill-outline-color", p.ext);
    set("predios-3d", "fill-extrusion-color", p.lote);
  }

  // No retrato, alinhar o maior lado do campus à altura disponível.
  function orientacao() {
    const retrato = window.innerWidth < window.innerHeight * .73;
    return { pitch: tresD ? (retrato ? 30 : 43) : 0, bearing: tresD && retrato ? 90 : 0 };
  }
  function vistaInicial(anim) {
    if (plano) { plano.limites = null; return atualizar(); }
    const w = mapa.getCanvas().clientWidth, h = mapa.getCanvas().clientHeight;
    const cel = w <= 760;
    const topo = Math.min(h * .35, cel ? 204 : w <= 1110 ? 155 : 96);
    const fundo = selecionada && cel ? h * .58 : cel ? 40 : 62;
    const direita = selecionada && !cel ? 400 : 0;
    const {pitch, bearing} = orientacao();
    const largura = bearing ? 230 : 330, prof = bearing ? 330 : 230;
    const ang = pitch * Math.PI / 180;
    const livre = Math.max(80, h-topo-fundo);
    const larguraLivre = (w-direita) * .95;
    // Compensar o aumento do lado próximo na projeção em perspectiva.
    const k = Math.min(larguraLivre / (largura + larguraLivre * prof * Math.sin(ang)/(3*h)),
      livre / (prof * Math.cos(ang)));
    const deslocamento = prof * k * Math.sin(ang) / (3*h);
    const centroY = (topo-fundo)/2 - prof*k*Math.cos(ang)*deslocamento/2;
    const zoom = Math.log2(k * 40075017 / 512);
    mapa.easeTo({ center: toLL([165,115]), zoom, pitch, bearing,
      offset: [-direita/2, centroY], duration: anim ? 600 : 0 });
  }

  // Sem WebGL, desenha no Canvas 2D com os mesmos dados, cones e marcadores.
  function iniciarPlano() {
    const el = document.createElement("canvas");
    const host = $("mapa");
    host.replaceChildren(el);
    host.className = "plano";
    plano = { el, limites: null };
    tresD = false;
    $("btn-3d").hidden = true;
    cameras.forEach(criarMarcador);
    el.addEventListener("click", e => {
      if (movendo) moverPara((e.offsetX - plano.x) / plano.k, (plano.y - e.offsetY) / plano.k);
    });
    new ResizeObserver(atualizar).observe(host);
    atualizar();
    document.body.dataset.pronto = "1";
    toast("Mapa em 2D · WebGL indisponível neste navegador.");
  }

  function desenharPlano(cones, cegos) {
    const { el, limites } = plano;
    const w = $("mapa").clientWidth, h = $("mapa").clientHeight;
    if (!w || !h) return;
    const pixel = Math.min(2, devicePixelRatio || 1);
    el.width = w * pixel;
    el.height = h * pixel;
    const ctx = el.getContext("2d");
    ctx.scale(pixel, pixel);
    const pequeno = w <= 760;
    const topo = pequeno ? 205 : 120;
    const direita = selecionada && !pequeno ? 400 : 0;
    const fundo = selecionada && pequeno ? h * .58 : 45;
    const [x0, y0, x1, y1] = limites || [-25, -25, 355, 255];
    const k = Math.max(.3, Math.min((w - direita - 16)/(x1-x0), (h - topo - fundo)/(y1-y0)));
    const x = (w - direita - (x0+x1)*k)/2, y = (h + topo - fundo + (y0+y1)*k)/2;
    Object.assign(plano, { x, y, k });
    const p = PALETAS[base === "satelite" ? "satelite" : tema];
    ctx.fillStyle = p.fundo;
    ctx.fillRect(0,0,w,h);
    ctx.lineJoin = ctx.lineCap = "round";
    function forma(pts, cor, borda, largura=1) {
      ctx.beginPath();
      for (const [px,py] of pts) ctx.lineTo(x+px*k,y-py*k);
      if (cor) { ctx.closePath(); ctx.fillStyle = cor; ctx.fill(); }
      if (borda) { ctx.lineWidth = largura; ctx.strokeStyle = borda; ctx.stroke(); }
    }
    quadras.forEach(q => forma(q, p.quadra));
    forma(D.campus, p.campus);
    [...parques,...D.verdes].forEach(v => forma(v, p.verde));
    D.estacionamentos.forEach(v => forma(v, p.estac));
    D.agua.forEach(v => forma(v, p.agua));
    ruas.forEach(v => forma(v, null, p.via, 14*k));
    D.vias.forEach(v => forma(v.pts, null, p.via, v.largura*k));
    ctx.setLineDash([5,4]);
    forma([...D.campus,D.campus[0]], null, p.muro, 1.5);
    ctx.setLineDash([]);
    ctx.drawImage(campus.piso,x,y-230*k,330*k,230*k);
    todosPredios.forEach(b => forma(b.pts, b.campus ? p.ext : p.lote, p.ext));
    if ($("c-predios").checked) {
      ctx.font = "11px system-ui";
      ctx.fillStyle = tema === "claro" ? "#334155" : "#ccd4df";
      ctx.textAlign = "center";
      for (const b of D.predios) {
        const centro = i => b.pts.reduce((t,pt)=>t+pt[i],0)/b.pts.length;
        ctx.fillText(b.nome, x+centro(0)*k, y-centro(1)*k, 90*k);
      }
    }
    const pontos = f => f.geometry.coordinates[0].map(([lng,lat]) => toXY({lng,lat}));
    if (cegos) cegos.geo.features.forEach(f => forma(pontos(f), "#dc262652"));
    for (const [nome,cor] of [["ext","#f871713d"],["b2","#f59e0b80"],["b1","#fcd34d47"]]) {
      cones[nome].features.forEach(f => forma(pontos(f), cor));
    }
    cones.cont.features.forEach(f => forma(pontos(f), null, f.properties.sel ? "#60a5fa" : "#ef4444", f.properties.sel ? 2.5 : 1));
    for (const c of cameras) {
      const m = marcadores[c.id].el;
      m.style.left = (x+c.x*k)+"px";
      m.style.top = (y-c.y*k)+"px";
    }
  }

  function iniciarMapa() {
    campus.pintar(null, tema, base);
    try {
      mapa = new maplibregl.Map({
        container: "mapa", style: estilo(), center: toLL([165, 115]), zoom: 17,
        antialias: true, attributionControl: false, maxPitch: 70,
        maxBounds: [toLL([-500, -450]), toLL([850, 700])],
      });
    } catch (error) {
      if (!/webgl/i.test(error.message) && window.maplibregl) throw error;
      return iniciarPlano();
    }
    mapa.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
    mapa.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-right");
    mapa.on("load", () => {
      campus.instalar(mapa);
      D.predios.forEach((p) => {
        const cx = p.pts.reduce((s, q) => s + q[0], 0) / p.pts.length, cy = p.pts.reduce((s, q) => s + q[1], 0) / p.pts.length;
        const el = document.createElement("div"); el.className = "predio-rot"; el.textContent = p.nome;
        new maplibregl.Marker({ element: el }).setLngLat(toLL([cx, cy])).addTo(mapa);
      });
      cameras.forEach(criarMarcador);
      vistaInicial(false);
      atualizar();
      document.body.dataset.pronto = "1";
    });
    mapa.on("resize", () => { if (document.body.dataset.pronto && !$("app").hidden) vistaInicial(false); });
    mapa.on("click", (e) => {
      if (!movendo) return;
      moverPara(...toXY(e.lngLat));
    });
  }

  function moverPara(x, y) {
    const c = cam(selecionada);
    const antes = c.x.toFixed(1) + ", " + c.y.toFixed(1);
    c.x = Math.round(x * 10) / 10; c.y = Math.round(y * 10) / 10;
    registrar(c, "Posição (m)", antes, c.x.toFixed(1) + ", " + c.y.toFixed(1));
    if (mapa) marcadores[c.id].mk.setLngLat(toLL([c.x, c.y]));
    pararMover();
    toast("Câmera movida. O cone foi recalculado com os prédios ao redor.");
    atualizar();
  }

  function criarMarcador(c) {
    const el = document.createElement("div");
    el.className = "cam" + (c.interna ? " int" : "");
    el.innerHTML = '<div class="ico"><svg><use href="#i-cam"/></svg></div><div class="rot"></div>';
    el.querySelector(".rot").textContent = c.id;

    el.addEventListener("click", (e) => { e.stopPropagation(); if (!movendo) selecionar(c.id); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") selecionar(c.id); });
    if (plano) {
      $("mapa").append(el);
      marcadores[c.id] = { el };
    } else marcadores[c.id] = { el, mk: new maplibregl.Marker({ element: el, anchor: "top", offset: [0, -15] }).setLngLat(toLL([c.x, c.y])).addTo(mapa) };
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "Câmera " + c.id + ", " + c.nome);
  }

  /* ---------- Atualização ---------- */
  function atualizar() {
    document.body.classList.toggle("maquete", tresD);
    if (!plano && (!mapa || !mapa.getSource("ext") || !marcadores[cameras[0].id])) return;
    const vis = new Set(visiveis().map((c) => c.id));
    cameras.forEach((c) => {
      const m = marcadores[c.id];
      m.el.style.display = vis.has(c.id) ? "" : "none";
      m.el.querySelector(".ico").style.borderColor = STATUS[c.status].cor;
      m.el.classList.toggle("sel", c.id === selecionada);
      m.el.classList.toggle("cam-mover", movendo && c.id === selecionada);
    });
    const g = geoCones();
    const cegosOn = $("c-cegos").checked;
    const r = cegosOn ? geoCegos() : null;
    if (plano) desenharPlano(g, r);
    else {
      const foco = cameras.find(c => c.id === selecionada && vis.has(c.id));
      const aberto = foco ? D.predios.findIndex(b => dentro([foco.x, foco.y], b.pts)) : -1;
      campus.mostrar(tresD, aberto);
      document.querySelectorAll(".predio-rot").forEach((el,i) => { el.hidden = tresD && aberto === i; });
      ["ext", "b2", "b1", "cont"].forEach((k) => mapa.getSource(k).setData(g[k]));
      mapa.getSource("cegos").setData(r ? r.geo : fc([]));
    }
    $("cobertura").hidden = !cegosOn;
    if (r) $("cobertura").innerHTML = "<b>" + r.pct + "% do campus coberto</b>Conta só as " + r.n + " câmeras operacionais e as paredes dos prédios. Em vermelho, o que nenhuma delas enxerga.";
    $("txt-cones").textContent = $("c-cones").checked ? "Ocultar cones" : "Mostrar cones";
    document.body.classList.toggle("sem-rotulos", !$("c-rotulos").checked);
    document.body.classList.toggle("sem-predios", !$("c-predios").checked);
  }

  const cam = (id) => cameras.find((c) => c.id === id);
  const f1 = (n) => Number(n).toFixed(1);

  function selecionar(id) {
    selecionada = id; aba = "vivo"; pausado = false;
    const c = cam(id);
    $("painel").hidden = false;
    $("app").classList.add("com-painel");
    preencherPainel(c);
    if (plano) return atualizar();
    const p = mapa.project(toLL([c.x, c.y]));
    if (c.interna || window.innerWidth <= 760 || p.x > mapa.getCanvas().clientWidth - 440 || p.x < 40 || p.y < 120 || p.y > mapa.getCanvas().clientHeight - 60) {
      mapa.easeTo({ center: toLL([c.x, c.y]), offset: window.innerWidth > 760 ? [-200, 0] : [0, 94 - window.innerHeight * .29], duration: 500 });
    }
    atualizar();
  }

  function preencherPainel(c) {
    $("p-titulo").textContent = c.id;
    const u = (c.alcance * c.util) / 100;
    const info = [
      ["Nome", c.nome], ["Setor", c.setor], ["Tipo", c.interna ? "Interna" : "Externa"], ["IP", c.ip], ["Modelo", c.modelo],
      ["Direção", f1(c.direcao) + "°"], ["FOV", f1(c.fov) + "°"], ["Alcance", f1(c.alcance) + " m"], ["Área útil", f1(u) + " m / " + c.util + "%"],
    ];
    const dl = $("p-info"); dl.innerHTML = "";
    info.forEach(([k, v]) => { const dt = document.createElement("dt"); dt.textContent = k; const dd = document.createElement("dd"); dd.textContent = v; dl.append(dt, dd); });
    const ch = $("p-recursos"); ch.innerHTML = "";
    if (!c.recursos.length) ch.innerHTML = '<span class="vazio">Nenhum recurso cadastrado.</span>';
    c.recursos.forEach((r) => { const s = document.createElement("span"); s.className = "chip"; s.textContent = (r === "Pessoas" ? "👥 " : "🚗 ") + r; ch.appendChild(s); });
    $("e-status").value = c.status;
    $("p-dot").style.background = STATUS[c.status].cor;
    const q = $("p-qualidade");
    const falta = [];
    if (!c.manutencao) falta.push("próxima manutenção");
    q.className = "qual " + (falta.length ? "falta" : "ok");
    q.textContent = falta.length ? "⚠ Falta: " + falta.join(", ") : "✓ Cadastro completo";
    $("e-direcao").value = c.direcao; $("e-fov").value = c.fov; $("e-alcance").value = c.alcance; $("e-util").value = c.util;
    $("o-direcao").textContent = c.direcao + "°"; $("o-fov").textContent = c.fov + "°"; $("o-alcance").textContent = c.alcance + " m"; $("o-util").textContent = c.util + "%";
    $("e-manutencao").value = c.manutencao || "";
    $("e-nome").value = c.nome;
    const edita = modo === "edicao";
    $("sec-edicao").hidden = !edita;
    $("e-status").disabled = !edita; $("e-manutencao").disabled = !edita; $("salvar-data").disabled = !edita;
    $("p-somente").hidden = edita;
    document.querySelectorAll(".abas button").forEach((b) => b.classList.toggle("on", b.dataset.aba === aba));
    mostrarAba();
  }

  function mostrarAba() {
    const c = cam(selecionada);
    const foto = aba === "foto";
    $("foto").hidden = !foto;
    $("pill").hidden = foto;
    document.querySelector(".v-bts").hidden = foto;
    if (foto) $("foto").src = c.foto || fotoSintetica(c);
  }

  /* ---------- Auditoria ---------- */
  function registrar(c, campo, de, para) {
    auditoria.unshift({ quando: new Date(), usuario: "demo (" + PERFIS[perfil].nome + ")", camera: c.id, campo, de: String(de === "" || de == null ? "—" : de), para: String(para === "" || para == null ? "—" : para) });
  }
  function toast(t) { const el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 2600); }

  /* ---------- Eventos: edição ---------- */
  [["e-direcao", "direcao", "Direção", "°"], ["e-fov", "fov", "FOV", "°"], ["e-alcance", "alcance", "Alcance", " m"], ["e-util", "util", "Área útil", "%"]].forEach(([id, k, rot, un]) => {
    let ini = null;
    $(id).addEventListener("input", (e) => {
      const c = cam(selecionada); if (!c || modo !== "edicao") return;
      if (ini === null) ini = c[k];
      c[k] = Number(e.target.value);
      $("o-" + k).textContent = c[k] + un;
      atualizar();
    });
    $(id).addEventListener("change", () => {
      const c = cam(selecionada);
      if (c && ini !== null && ini !== c[k]) registrar(c, rot, ini + un, c[k] + un);
      ini = null; if (c) preencherPainel(c);
    });
  });
  $("e-status").addEventListener("change", (e) => {
    const c = cam(selecionada); if (modo !== "edicao") return;
    const antes = c.status; c.status = e.target.value;
    registrar(c, "Status", STATUS[antes].nome, STATUS[c.status].nome);
    preencherPainel(c); atualizar();
  });
  $("salvar-data").addEventListener("click", () => {
    const c = cam(selecionada); const v = $("e-manutencao").value;
    if (v === (c.manutencao || "")) return toast("A data não mudou.");
    registrar(c, "Próxima manutenção", c.manutencao, v); c.manutencao = v;
    preencherPainel(c); toast("Data de manutenção salva.");
  });
  $("btn-renomear").addEventListener("click", () => { $("renomear").hidden = !$("renomear").hidden; $("e-nome").focus(); });
  $("salvar-nome").addEventListener("click", () => {
    const c = cam(selecionada); const v = $("e-nome").value.trim();
    if (!v || v === c.nome) return;
    registrar(c, "Nome", c.nome, v); c.nome = v; $("renomear").hidden = true; preencherPainel(c);
  });
  function pararMover() { movendo = false; $("aviso-mover").hidden = true; (plano ? plano.el : mapa.getCanvas()).style.cursor = ""; atualizar(); }
  $("btn-mover").addEventListener("click", () => { movendo = true; $("aviso-mover").hidden = false; (plano ? plano.el : mapa.getCanvas()).style.cursor = "crosshair"; atualizar(); });
  $("cancelar-mover").addEventListener("click", pararMover);
  $("e-foto").addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const c = cam(selecionada);
    const fr = new FileReader();
    fr.onload = () => { c.foto = fr.result; registrar(c, "Imagem da câmera", c.fotoNome || "padrão", f.name); c.fotoNome = f.name; aba = "foto"; preencherPainel(c); toast("Imagem carregada só nesta aba; nada é enviado."); };
    fr.readAsDataURL(f);
    e.target.value = "";
  });
  $("btn-desativar").addEventListener("click", () => {
    const c = cam(selecionada);
    if (c.status === "desativada") return toast("A câmera já está desativada.");
    registrar(c, "Status", STATUS[c.status].nome, "Desativada"); c.status = "desativada";
    toast("Câmera desativada. Ela continua no histórico, como no sistema original.");
    preencherPainel(c); atualizar();
  });

  /* ---------- Eventos: interface ---------- */
  D.setores.forEach((s) => { const o = document.createElement("option"); o.value = s; o.textContent = s; $("setor").appendChild(o); });
  $("setor").addEventListener("change", atualizar);
  ["c-cones", "c-util", "c-cegos", "c-rotulos", "c-predios"].forEach((id) => $(id).addEventListener("change", atualizar));
  $("btn-cones").addEventListener("click", () => { $("c-cones").checked = !$("c-cones").checked; atualizar(); });
  $("btn-controles").addEventListener("click", (e) => { e.stopPropagation(); $("controles").hidden = !$("controles").hidden; });
  document.addEventListener("click", (e) => {
    if (!$("controles").contains(e.target) && e.target !== $("btn-controles")) $("controles").hidden = true;
    if (!e.target.closest(".busca")) $("resultados").hidden = true;
  });

  function buscar() {
    const q = $("busca").value.trim().toLowerCase();
    const ul = $("resultados"); ul.innerHTML = "";
    if (!q) { ul.hidden = true; return []; }
    const r = visiveis().filter((c) => [c.id, c.nome, c.ip, c.setor, c.modelo].join(" ").toLowerCase().includes(q));
    r.forEach((c) => {
      const li = document.createElement("li"); li.tabIndex = 0;
      li.textContent = c.id + " · " + c.nome;
      const s = document.createElement("small"); s.textContent = c.setor + " · " + c.ip + " · " + STATUS[c.status].nome; li.appendChild(s);
      li.addEventListener("click", () => { ul.hidden = true; selecionar(c.id); });
      li.addEventListener("keydown", (e) => { if (e.key === "Enter") { ul.hidden = true; selecionar(c.id); } });
      ul.appendChild(li);
    });
    if (!r.length) ul.innerHTML = '<li class="vazio">Nenhuma câmera encontrada.</li>';
    ul.hidden = false;
    return r;
  }
  $("busca").addEventListener("input", buscar);
  $("busca").addEventListener("keydown", (e) => { if (e.key === "Enter") { const r = buscar(); if (r.length) { $("resultados").hidden = true; selecionar(r[0].id); } } });

  document.querySelectorAll("[data-base]").forEach((b) => b.addEventListener("click", () => {
    base = b.dataset.base;
    document.querySelectorAll("[data-base]").forEach((x) => x.classList.toggle("on", x === b));
    pintar();
    if (base === "satelite") toast("Base de satélite simulada: a demo não usa imagens de satélite reais.");
  }));
  document.querySelectorAll("[data-modo]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.modo === "edicao" && !PERFIS[perfil].edita) return toast("Seu perfil (operador) só consulta. Entre como editor ou administrador.");
    modo = b.dataset.modo;
    document.querySelectorAll("[data-modo]").forEach((x) => x.classList.toggle("on", x === b));
    if (modo !== "edicao" && movendo) pararMover();
    if (selecionada) preencherPainel(cam(selecionada));
  }));
  $("btn-3d").addEventListener("click", () => {
    tresD = !tresD;
    $("btn-3d").classList.toggle("ativo", tresD);
    $("btn-3d").setAttribute("aria-pressed", String(tresD));
    $("btn-3d").textContent = tresD ? "⬢ 3D" : "▱ 2D";
    mapa.setLayoutProperty("predios-3d", "visibility", tresD ? "visible" : "none");
    mapa.setLayoutProperty("piso", "visibility", tresD ? "visible" : "none");
    atualizar();
    vistaInicial(true);
  });
  $("btn-tema").addEventListener("click", () => {
    tema = tema === "escuro" ? "claro" : "escuro";
    document.documentElement.dataset.theme = tema;
    $("btn-tema").textContent = tema === "escuro" ? "☀ Dia" : "☾ Noite";
    $("btn-tema").setAttribute("aria-label", tema === "escuro" ? "Mudar para dia" : "Mudar para noite");
    pintar();
  });
  $("btn-enquadrar").addEventListener("click", () => {
    const vs = visiveis(); if (!vs.length) return;
    const xs = vs.map((c) => c.x), ys = vs.map((c) => c.y);
    if (plano) {
      plano.limites = [Math.min(...xs)-30, Math.min(...ys)-30, Math.max(...xs)+30, Math.max(...ys)+30];
      return atualizar();
    }
    mapa.fitBounds([toLL([Math.min(...xs) - 30, Math.min(...ys) - 30]), toLL([Math.max(...xs) + 30, Math.max(...ys) + 30])],
      { padding: { top: window.innerWidth <= 760 ? 205 : 120, bottom: 60, left: 40,
        right: selecionada && window.innerWidth > 760 ? 440 : 40 }, ...orientacao(), duration: 700 });
  });
  $("btn-inicio").addEventListener("click", () => vistaInicial(true));

  function baixar(nome, linhas) {
    const csv = "\ufeff" + linhas.map((l) => l.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = nome; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const COLS = ["id", "nome", "setor", "tipo", "modelo", "ip", "status", "x_m", "y_m", "direcao", "fov", "alcance_m", "area_util_pct", "recursos", "proxima_manutencao"];
  const linhaCam = (c) => [c.id, c.nome, c.setor, c.interna ? "interna" : "externa", c.modelo, c.ip, c.status, c.x, c.y, c.direcao, c.fov, c.alcance, c.util, c.recursos.join("|"), c.manutencao];
  $("btn-modelo").addEventListener("click", () => baixar("modelo-cameras.csv", [COLS, ["CAM-NOVA-01", "Exemplo", "Acesso", "externa", "DS-2CDXXXX", "192.0.2.50", "operacional", 120, 60, 90, 90, 40, 70, "Pessoas", "2027-01-31"]]));
  $("btn-exportar").addEventListener("click", () => baixar("cameras-demo.csv", [COLS].concat(cameras.map(linhaCam))));

  $("btn-auditoria").addEventListener("click", () => {
    if (!PERFIS[perfil].auditoria) return toast("Só o administrador vê a auditoria.");
    const corpo = $("aud-corpo");
    if (!auditoria.length) corpo.innerHTML = '<p class="dica">Nenhuma alteração ainda. Entre em EDIÇÃO e mude o status, o cone ou a manutenção de uma câmera.</p>';
    else {
      const t = document.createElement("table");
      t.innerHTML = "<thead><tr><th>Quando</th><th>Usuário</th><th>Câmera</th><th>Campo</th><th>De</th><th>Para</th></tr></thead><tbody></tbody>";
      auditoria.forEach((r) => { const tr = document.createElement("tr"); [r.quando.toLocaleTimeString("pt-BR"), r.usuario, r.camera, r.campo, r.de, r.para].forEach((v) => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); }); t.tBodies[0].appendChild(tr); });
      corpo.innerHTML = ""; corpo.appendChild(t);
    }
    $("controles").hidden = true;
    $("auditoria").hidden = false;
  });
  $("auditoria").addEventListener("click", (e) => { if (e.target === $("auditoria") || e.target.hasAttribute("data-fechar")) $("auditoria").hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { $("auditoria").hidden = true; if (movendo) pararMover(); } });

  $("fechar-painel").addEventListener("click", () => { selecionada = null; $("painel").hidden = true; $("app").classList.remove("com-painel"); if (movendo) pararMover(); atualizar(); });
  document.querySelectorAll(".abas button").forEach((b) => b.addEventListener("click", () => { aba = b.dataset.aba; document.querySelectorAll(".abas button").forEach((x) => x.classList.toggle("on", x === b)); mostrarAba(); }));
  $("v-parar").addEventListener("click", () => { pausado = !pausado; $("v-parar").textContent = pausado ? "▶" : "■"; });
  $("v-tela").addEventListener("click", () => { const v = document.querySelector(".video"); if (document.fullscreenElement) document.exitFullscreen(); else if (v.requestFullscreen) v.requestFullscreen(); });

  $("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    perfil = $("login-perfil").value;
    modo = "visualizacao";
    document.querySelectorAll("[data-modo]").forEach((x) => x.classList.toggle("on", x.dataset.modo === "visualizacao"));
    $("login").hidden = true; $("app").hidden = false;
    $("usuario").textContent = "demo " + PERFIS[perfil].nome;
    $("btn-auditoria").hidden = !PERFIS[perfil].auditoria;
    $("btn-3d").classList.toggle("ativo", tresD);
    if (plano) atualizar(); else if (!mapa) iniciarMapa(); else { mapa.resize(); atualizar(); }
  });
  $("btn-sair").addEventListener("click", () => {
    selecionada = null; $("painel").hidden = true; $("app").classList.remove("com-painel");
    $("app").hidden = true; $("login").hidden = false;
  });

  /* ---------- Vídeo sintético ---------- */
  const cv = $("video"), ctx = cv.getContext("2d");
  const W = cv.width, H = cv.height;
  const hash = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };
  const ruidoC = document.createElement("canvas"); ruidoC.width = 160; ruidoC.height = 75;
  const rctx = ruidoC.getContext("2d");
  function ruido(a) {
    const img = rctx.createImageData(160, 75);
    for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = a; }
    rctx.putImageData(img, 0, 0);
    return ruidoC;
  }
  function carro(g, x, y, cor, esc) {
    g.save(); g.translate(x, y); g.scale(esc, esc);
    g.fillStyle = cor; g.fillRect(-30, -14, 60, 16); g.fillRect(-18, -26, 34, 13);
    g.fillStyle = "#bfe3ff"; g.fillRect(-14, -23, 12, 9); g.fillRect(1, -23, 12, 9);
    g.fillStyle = "#111"; g.beginPath(); g.arc(-18, 3, 6, 0, 7); g.arc(18, 3, 6, 0, 7); g.fill();
    g.restore();
  }
  function pessoa(g, x, y, esc, fase) {
    g.save(); g.translate(x, y); g.scale(esc, esc);
    g.fillStyle = "#2b4a8b"; g.fillRect(-5, -30, 10, 18);
    g.fillStyle = "#e0b48a"; g.beginPath(); g.arc(0, -36, 5, 0, 7); g.fill();
    g.strokeStyle = "#333"; g.lineWidth = 3; g.beginPath();
    g.moveTo(-2, -12); g.lineTo(-2 + Math.sin(fase) * 5, 0); g.moveTo(2, -12); g.lineTo(2 - Math.sin(fase) * 5, 0); g.stroke();
    g.restore();
  }
  function cenaExterna(g, c, t) {
    const s = hash(c.id);
    const ceu = g.createLinearGradient(0, 0, 0, 120); ceu.addColorStop(0, "#7fb2e5"); ceu.addColorStop(1, "#b9d6f0");
    g.fillStyle = ceu; g.fillRect(0, 0, W, 120);
    g.fillStyle = "#6b8f4e"; g.fillRect(0, 105, W, 30);
    g.fillStyle = "#8c8f94"; g.fillRect(0, 130, W, H - 130);
    g.strokeStyle = "#f1f1f1"; g.lineWidth = 4;
    for (let i = 0; i < 6; i++) { const x = 40 + i * 120 + (s % 30); g.beginPath(); g.moveTo(x, 150); g.lineTo(x - 30, H); g.stroke(); }
    const cores = ["#d33", "#eee", "#ddd", "#3a6ea5", "#999"];
    for (let i = 0; i < 5; i++) if ((s >> i) & 1 || i === 1) carro(g, 100 + i * 120 + (s % 30), 200, cores[(i + s) % cores.length], 1.1);
    const v = ((t * 0.06 + s) % (W + 200)) - 100;
    carro(g, W - v, 270, "#4b5563", 1.3);
    const px = ((t * 0.025 + s * 7) % (W + 60)) - 30;
    pessoa(g, px, 262, 1.4, t / 160);
  }
  function cenaInterna(g, c, t) {
    const s = hash(c.id);
    g.fillStyle = "#d9d4c8"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#c2bcae"; g.beginPath(); g.moveTo(0, 0); g.lineTo(230, 110); g.lineTo(230, 200); g.lineTo(0, H); g.fill();
    g.beginPath(); g.moveTo(W, 0); g.lineTo(410, 110); g.lineTo(410, 200); g.lineTo(W, H); g.fill();
    g.fillStyle = "#9f9a8f"; g.beginPath(); g.moveTo(0, H); g.lineTo(230, 200); g.lineTo(410, 200); g.lineTo(W, H); g.fill();
    g.fillStyle = "#eeeae0"; g.fillRect(230, 110, 180, 90);
    g.fillStyle = "#fffbe6"; for (let i = 0; i < 4; i++) { const k = i / 4; g.fillRect(300 - 140 * (1 - k) * 0.4, 20 + k * 80, 40 + 120 * (1 - k) * 0.4, 6); }
    g.fillStyle = "#7c6f5a"; g.fillRect(250, 140, 30, 60); g.fillRect(360, 140, 30, 60);
    const ida = (t * 0.02 + s) % 200, k = ida < 100 ? ida / 100 : 2 - ida / 100;
    pessoa(g, 300 + Math.sin(t / 2000) * 30, 200 + k * 90, 0.9 + k * 1.2, t / 160);
  }
  function faixa(g, c, msg, cor) {
    g.fillStyle = "rgba(0,0,0,.75)"; g.fillRect(0, 0, W, 16); g.fillRect(0, H - 16, W, 16);
    g.font = "11px monospace"; g.fillStyle = "#fff"; g.fillText(c.id + " " + c.nome, 6, 12);
    const agora = new Date().toLocaleString("pt-BR"); g.fillText(agora, W - g.measureText(agora).width - 6, 12);
    g.fillStyle = "#fbbf24"; g.fillText("DEMONSTRAÇÃO · imagem sintética, sem local real", 6, H - 4);
    if (msg) {
      g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(0, H / 2 - 22, W, 44);
      g.fillStyle = cor; g.font = "bold 20px monospace"; g.fillText(msg, (W - g.measureText(msg).width) / 2, H / 2 + 7);
    }
  }
  const congelado = {};
  function quadro(t) {
    requestAnimationFrame(quadro);
    if ($("painel").hidden || !selecionada || aba !== "vivo") return;
    const c = cam(selecionada);
    const pill = $("pill");
    if (c.status === "desativada") {
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); faixa(ctx, c, "CÂMERA DESATIVADA", "#9ca3af");
      pill.textContent = "● SEM VÍDEO"; pill.style.background = "#4b5563"; return;
    }
    if (c.status === "offline") {
      ctx.imageSmoothingEnabled = false; ctx.drawImage(ruido(255), 0, 0, W, H); faixa(ctx, c, "SEM SINAL", "#ef4444");
      pill.textContent = "● OFFLINE"; pill.style.background = "#7f1d1d"; return;
    }
    let tt = t;
    if (c.status === "manutencao" || pausado) { congelado[c.id] = congelado[c.id] || t; tt = congelado[c.id]; } else delete congelado[c.id];
    (c.interna ? cenaInterna : cenaExterna)(ctx, c, tt);
    ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.07; ctx.drawImage(ruido(255), 0, 0, W, H); ctx.globalAlpha = 1;
    if (c.status === "manutencao") { faixa(ctx, c, "EM MANUTENÇÃO · IMAGEM CONGELADA", "#f59e0b"); pill.textContent = "● MANUTENÇÃO"; pill.style.background = "#b45309"; }
    else { faixa(ctx, c); pill.textContent = pausado ? "❚❚ PAUSADO" : "● AO VIVO"; pill.style.background = pausado ? "#4b5563" : "#dc2626"; }
  }
  requestAnimationFrame(quadro);

  const fotos = {};
  function fotoSintetica(c) {
    if (fotos[c.id]) return fotos[c.id];
    const k = document.createElement("canvas"); k.width = W; k.height = H;
    const g = k.getContext("2d");
    (c.interna ? cenaInterna : cenaExterna)(g, c, 4000);
    g.fillStyle = "rgba(0,0,0,.7)"; g.fillRect(0, H - 22, W, 22);
    g.fillStyle = "#fff"; g.font = "12px monospace";
    g.fillText("FOTO CADASTRADA · " + c.id + " · imagem sintética de demonstração", 8, H - 7);
    return (fotos[c.id] = k.toDataURL("image/jpeg", 0.85));
  }
})();
