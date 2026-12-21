/* Mapa CFTV — demonstração para navegador.
 * Tudo roda localmente: sem servidor, sem tiles de terceiros, sem câmeras reais.
 * As alterações ficam só na memória desta aba. */
(function () {
  "use strict";

  const D = window.DEMO_DATA;
  // Escala do desenho do campus (as distâncias das câmeras ficam em metros reais)
  (function escalar(k) {
    const e = (p) => [p[0] * k, p[1] * k];
    D.areaInteresse = D.areaInteresse.map(e);
    D.muro = D.muro.map(e);
    D.vias = D.vias.map((l) => l.map(e));
    ["predios", "estacionamentos", "verdes", "agua"].forEach((g) => D[g].forEach((o) => (o.pts = o.pts.map(e))));
    D.cameras.forEach((c) => { c.x *= k; c.y *= k; });
  })(D.escala || 1);
  const LAT_M = 110540;
  const LON_M = 111320 * Math.cos((D.origin.lat * Math.PI) / 180);
  const toLL = ([x, y]) => [D.origin.lon + x / LON_M, D.origin.lat + y / LAT_M];
  const ring = (pts) => {
    const r = pts.map(toLL);
    r.push(r[0]);
    return r;
  };

  const STATUS = {
    operacional: { nome: "Operacional", cor: "#22c55e", cls: "op" },
    manutencao: { nome: "Manutenção", cor: "#f59e0b", cls: "ma" },
    offline: { nome: "Offline", cor: "#ef4444", cls: "of" },
  };
  const PERFIS = {
    operador: { nome: "Operador", edita: false, auditoria: false },
    editor: { nome: "Editor", edita: true, auditoria: false },
    admin: { nome: "Administrador", edita: true, auditoria: true },
  };
  const TEMAS = {
    escuro: { fundo: "#0e1420", area: "#131b2a", muro: "#3b4a63", verde: "#14301f", estac: "#1c2433", agua: "#12345a", predio: "#2a3548", predioBorda: "#45536b", via: "#2b3447" },
    claro: { fundo: "#e4e9ef", area: "#f4f6f9", muro: "#94a3b8", verde: "#cfe8d2", estac: "#dfe3ea", agua: "#a9cdf0", predio: "#c7cfdb", predioBorda: "#9aa6b8", via: "#ffffff" },
  };

  const cameras = D.cameras.map((c) => ({ ...c }));
  const auditoria = [];
  let perfil = "editor";
  let selecionada = null;
  let tema = "escuro";
  let mapa = null;
  let mexeuNoMapa = false;
  let limites = null;
  const marcadores = {};

  const $ = (id) => document.getElementById(id);

  /* ---------- Geometria ---------- */
  function conePts(c, passos = 24) {
    const pts = [[c.x, c.y]];
    const ini = c.direcao - c.fov / 2;
    for (let i = 0; i <= passos; i++) {
      const a = ((ini + (c.fov * i) / passos) * Math.PI) / 180;
      pts.push([c.x + c.alcance * Math.sin(a), c.y + c.alcance * Math.cos(a)]);
    }
    return pts;
  }
  function dentroPoligono([x, y], pts) {
    let dentro = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  }
  function veOPonto(c, x, y) {
    const dx = x - c.x, dy = y - c.y;
    const dist = Math.hypot(dx, dy);
    if (dist > c.alcance) return false;
    if (dist < 1) return true;
    const ang = (Math.atan2(dx, dy) * 180) / Math.PI;
    let dif = Math.abs(((ang - c.direcao + 540) % 360) - 180);
    return dif <= c.fov / 2;
  }

  /* ---------- Fontes do mapa ---------- */
  const fc = (features) => ({ type: "FeatureCollection", features });
  const poly = (pts, props = {}) => ({ type: "Feature", properties: props, geometry: { type: "Polygon", coordinates: [ring(pts)] } });

  function visiveis() {
    const q = $("busca").value.trim().toLowerCase();
    const f = $("filtro").value;
    return cameras.filter((c) => {
      if (f !== "todos" && c.status !== f) return false;
      if (!q) return true;
      return [c.id, c.nome, c.setor, c.ip, c.modelo].join(" ").toLowerCase().includes(q);
    });
  }

  function dadosCones() {
    return fc(visiveis().map((c) => poly(conePts(c), { cor: STATUS[c.status].cor, sel: c.id === selecionada ? 1 : 0 })));
  }

  function calcularCegos() {
    const passo = 10;
    const a = D.areaInteresse;
    const xs = a.map((p) => p[0]), ys = a.map((p) => p[1]);
    const ativas = cameras.filter((c) => c.status === "operacional");
    const cegos = [];
    let total = 0, cobertas = 0;
    for (let x = Math.min(...xs); x < Math.max(...xs); x += passo) {
      for (let y = Math.min(...ys); y < Math.max(...ys); y += passo) {
        const cx = x + passo / 2, cy = y + passo / 2;
        if (!dentroPoligono([cx, cy], a)) continue;
        if (D.predios.some((p) => dentroPoligono([cx, cy], p.pts))) continue;
        total++;
        if (ativas.some((c) => veOPonto(c, cx, cy))) cobertas++;
        else cegos.push(poly([[x, y], [x + passo, y], [x + passo, y + passo], [x, y + passo]]));
      }
    }
    return { geo: fc(cegos), pct: total ? Math.round((cobertas / total) * 100) : 0, ativas: ativas.length };
  }

  /* ---------- Mapa ---------- */
  function estilo() {
    const t = TEMAS[tema];
    return {
      version: 8,
      sources: {
        area: { type: "geojson", data: fc([poly(D.areaInteresse)]) },
        verdes: { type: "geojson", data: fc(D.verdes.map((v) => poly(v.pts))) },
        estac: { type: "geojson", data: fc(D.estacionamentos.map((v) => poly(v.pts))) },
        agua: { type: "geojson", data: fc(D.agua.map((v) => poly(v.pts))) },
        predios: { type: "geojson", data: fc(D.predios.map((p) => poly(p.pts, { nome: p.nome }))) },
        vias: { type: "geojson", data: fc(D.vias.map((l) => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: l.map(toLL) } }))) },
        muro: { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: D.muro.map(toLL) } } },
        cegos: { type: "geojson", data: fc([]) },
        cones: { type: "geojson", data: fc([]) },
      },
      layers: [
        { id: "fundo", type: "background", paint: { "background-color": t.fundo } },
        { id: "area", type: "fill", source: "area", paint: { "fill-color": t.area } },
        { id: "verdes", type: "fill", source: "verdes", paint: { "fill-color": t.verde } },
        { id: "estac", type: "fill", source: "estac", paint: { "fill-color": t.estac } },
        { id: "agua", type: "fill", source: "agua", paint: { "fill-color": t.agua } },
        { id: "vias", type: "line", source: "vias", paint: { "line-color": t.via, "line-width": ["interpolate", ["linear"], ["zoom"], 15, 4, 19, 22] }, layout: { "line-cap": "round" } },
        { id: "predios", type: "fill", source: "predios", paint: { "fill-color": t.predio, "fill-outline-color": t.predioBorda } },
        { id: "muro", type: "line", source: "muro", paint: { "line-color": t.muro, "line-width": 2, "line-dasharray": [3, 2] } },
        { id: "cegos", type: "fill", source: "cegos", paint: { "fill-color": "#ef4444", "fill-opacity": 0.28, "fill-antialias": false } },
        { id: "cones", type: "fill", source: "cones", paint: { "fill-color": ["get", "cor"], "fill-opacity": ["case", ["==", ["get", "sel"], 1], 0.42, 0.2] } },
        { id: "cones-borda", type: "line", source: "cones", paint: { "line-color": ["get", "cor"], "line-width": ["case", ["==", ["get", "sel"], 1], 2, 1], "line-opacity": 0.8 } },
      ],
    };
  }

  function aplicarTema() {
    const t = TEMAS[tema];
    document.documentElement.dataset.theme = tema;
    if (!mapa || !mapa.isStyleLoaded()) return;
    mapa.setPaintProperty("fundo", "background-color", t.fundo);
    mapa.setPaintProperty("area", "fill-color", t.area);
    mapa.setPaintProperty("verdes", "fill-color", t.verde);
    mapa.setPaintProperty("estac", "fill-color", t.estac);
    mapa.setPaintProperty("agua", "fill-color", t.agua);
    mapa.setPaintProperty("vias", "line-color", t.via);
    mapa.setPaintProperty("predios", "fill-color", t.predio);
    mapa.setPaintProperty("predios", "fill-outline-color", t.predioBorda);
    mapa.setPaintProperty("muro", "line-color", t.muro);
  }

  function iniciarMapa() {
    const xs = D.areaInteresse.map((p) => p[0]), ys = D.areaInteresse.map((p) => p[1]);
    const sw = toLL([Math.min(...xs) - 30, Math.min(...ys) - 30]);
    const ne = toLL([Math.max(...xs) + 30, Math.max(...ys) + 30]);
    limites = [sw, ne];
    mapa = new maplibregl.Map({
      container: "mapa",
      style: estilo(),
      bounds: limites,
      fitBoundsOptions: { padding: 20 },
      maxBounds: [toLL([-600, -500]), toLL([1300, 1000])],
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
    });
    mapa.touchZoomRotate.disableRotation();
    mapa.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    mapa.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "top-left");
    mapa.on("load", () => {
      D.predios.forEach((p) => {
        const cx = p.pts.reduce((s, q) => s + q[0], 0) / p.pts.length;
        const cy = p.pts.reduce((s, q) => s + q[1], 0) / p.pts.length;
        const el = document.createElement("div");
        el.className = "predio-rot";
        el.textContent = p.nome;
        new maplibregl.Marker({ element: el }).setLngLat(toLL([cx, cy])).addTo(mapa);
      });
      cameras.forEach(criarMarcador);
      atualizarTudo();
      document.body.dataset.pronto = "1";
    });
    ["dragstart", "zoomstart"].forEach((ev) => mapa.on(ev, (e) => { if (e.originalEvent) mexeuNoMapa = true; }));
    window.addEventListener("resize", reajustar);
  }

  function criarMarcador(c) {
    const el = document.createElement("div");
    el.className = "cam";
    el.innerHTML = '<div class="ico">●</div><div class="rot"></div>';
    el.querySelector(".rot").textContent = c.id.replace("CAM-DEMO-", "CAM ");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", c.id + " " + c.nome);
    el.addEventListener("click", (e) => { e.stopPropagation(); selecionar(c.id); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") selecionar(c.id); });
    marcadores[c.id] = { el, mk: new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(toLL([c.x, c.y])).addTo(mapa) };
  }

  function reajustar() {
    if (!mapa) return;
    mapa.resize();
    if (!mexeuNoMapa) mapa.fitBounds(limites, { padding: 20, duration: 0 });
  }

  /* ---------- Interface ---------- */
  function atualizarTudo() {
    const vis = new Set(visiveis().map((c) => c.id));
    cameras.forEach((c) => {
      const m = marcadores[c.id];
      if (!m) return;
      m.el.querySelector(".ico").style.background = STATUS[c.status].cor;
      m.el.style.display = vis.has(c.id) ? "" : "none";
      m.el.classList.toggle("sel", c.id === selecionada);
    });
    if (mapa && mapa.getSource("cones")) {
      mapa.getSource("cones").setData($("ver-cones").checked ? dadosCones() : fc([]));
      const verCegos = $("ver-cegos").checked;
      const r = verCegos ? calcularCegos() : null;
      mapa.getSource("cegos").setData(verCegos ? r.geo : fc([]));
      $("legenda-cegos").hidden = !verCegos;
      $("cobertura").hidden = !verCegos;
      if (r) {
        $("cobertura").innerHTML = "<b>" + r.pct + "% da área coberta</b>Considera só as " + r.ativas +
          " câmeras operacionais. Mude o status ou o ângulo de uma câmera e veja os pontos cegos mudarem.";
      }
    }
    desenharLista(vis);
    desenharResumo();
  }

  function desenharResumo() {
    const n = (s) => cameras.filter((c) => c.status === s).length;
    $("resumo").innerHTML =
      "<div><b>" + n("operacional") + "</b><span>operacionais</span></div>" +
      "<div><b>" + n("manutencao") + "</b><span>manutenção</span></div>" +
      "<div><b>" + n("offline") + "</b><span>offline</span></div>";
  }

  function desenharLista(vis) {
    const ul = $("lista-cameras");
    ul.innerHTML = "";
    cameras.filter((c) => vis.has(c.id)).forEach((c) => {
      const li = document.createElement("li");
      li.className = c.id === selecionada ? "ativo" : "";
      li.tabIndex = 0;
      li.innerHTML = '<b><i class="dot ' + STATUS[c.status].cls + '"></i></b><span></span>';
      li.querySelector("b").append(c.id + " · " + c.nome);
      li.querySelector("span").textContent = c.setor + " · " + STATUS[c.status].nome + " · " + c.ip;
      li.addEventListener("click", () => selecionar(c.id, true));
      li.addEventListener("keydown", (e) => { if (e.key === "Enter") selecionar(c.id, true); });
      ul.appendChild(li);
    });
    if (!ul.children.length) ul.innerHTML = '<li class="muted">Nenhuma câmera encontrada.</li>';
  }

  function cam(id) { return cameras.find((c) => c.id === id); }

  function selecionar(id, centralizar) {
    selecionada = id;
    const c = cam(id);
    $("painel").hidden = false;
    $("p-titulo").textContent = c.id + " · " + c.nome;
    $("p-sub").textContent = c.setor + " · " + c.modelo;
    const dados = [
      ["Status", STATUS[c.status].nome], ["IP", c.ip], ["Gravador", c.nvr + " · canal " + c.canal],
      ["Observação", c.observacao],
    ];
    $("p-dados").innerHTML = "";
    dados.forEach(([k, v]) => {
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v;
      $("p-dados").append(dt, dd);
    });
    $("e-direcao").value = c.direcao; $("e-fov").value = c.fov; $("e-alcance").value = c.alcance;
    $("e-status").value = c.status; $("e-manutencao").value = c.manutencao || "";
    mostrarValores(c);
    const pode = PERFIS[perfil].edita;
    ["e-direcao", "e-fov", "e-alcance", "e-status", "e-manutencao"].forEach((k) => ($(k).disabled = !pode));
    $("p-permissao").hidden = pode;
    setTimeout(() => {
      reajustar();
      if (centralizar && mapa && mexeuNoMapa) mapa.easeTo({ center: toLL([c.x, c.y]), duration: 400 });
    }, 0);
    atualizarTudo();
  }

  function mostrarValores(c) {
    $("o-direcao").textContent = c.direcao + "°";
    $("o-fov").textContent = c.fov + "°";
    $("o-alcance").textContent = c.alcance + " m";
    const q = $("p-qualidade");
    const faltando = [];
    if (!c.manutencao) faltando.push("data de manutenção");
    if (!c.ip) faltando.push("IP");
    q.className = "qualidade " + (faltando.length ? "falta" : "ok");
    q.textContent = faltando.length ? "⚠ Cadastro incompleto: falta " + faltando.join(", ") + "." : "✓ Cadastro completo";
  }

  function registrar(c, campo, de, para) {
    auditoria.unshift({ quando: new Date(), usuario: "demo (" + PERFIS[perfil].nome + ")", camera: c.id, campo, de: String(de || "—"), para: String(para || "—") });
  }

  function editar(campo, valor, rotulo) {
    const c = cam(selecionada);
    if (!c || !PERFIS[perfil].edita) return;
    const antigo = c[campo];
    if (String(antigo) === String(valor)) return;
    c[campo] = valor;
    registrar(c, rotulo, campo === "status" ? STATUS[antigo].nome : antigo, campo === "status" ? STATUS[valor].nome : valor);
    if (campo === "status") selecionar(c.id); else { mostrarValores(c); atualizarTudo(); }
  }

  // Sliders: atualiza o cone ao arrastar e audita ao soltar
  [["e-direcao", "direcao", "Direção"], ["e-fov", "fov", "Campo de visão"], ["e-alcance", "alcance", "Alcance"]].forEach(([id, campo, rot]) => {
    let inicio = null;
    $(id).addEventListener("input", (e) => {
      const c = cam(selecionada);
      if (!c || !PERFIS[perfil].edita) return;
      if (inicio === null) inicio = c[campo];
      c[campo] = Number(e.target.value);
      mostrarValores(c);
      atualizarTudo();
    });
    $(id).addEventListener("change", () => {
      const c = cam(selecionada);
      if (c && inicio !== null && inicio !== c[campo]) registrar(c, rot, inicio, c[campo]);
      inicio = null;
    });
  });
  $("e-status").addEventListener("change", (e) => editar("status", e.target.value, "Status"));
  $("e-manutencao").addEventListener("change", (e) => editar("manutencao", e.target.value, "Próxima manutenção"));

  $("fechar-painel").addEventListener("click", () => { selecionada = null; $("painel").hidden = true; atualizarTudo(); setTimeout(reajustar, 0); });
  $("busca").addEventListener("input", atualizarTudo);
  $("filtro").addEventListener("change", atualizarTudo);
  $("ver-cones").addEventListener("change", atualizarTudo);
  $("ver-cegos").addEventListener("change", atualizarTudo);
  $("btn-tema").addEventListener("click", () => { tema = tema === "escuro" ? "claro" : "escuro"; aplicarTema(); });

  $("btn-csv").addEventListener("click", () => {
    const cols = ["id", "nome", "setor", "modelo", "status", "ip", "nvr", "canal", "direcao", "fov", "alcance", "manutencao"];
    const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const csv = [cols.join(";")].concat(cameras.map((c) => cols.map((k) => esc(c[k])).join(";"))).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "cameras-demo.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $("btn-auditoria").addEventListener("click", () => {
    const corpo = $("aud-corpo");
    if (!auditoria.length) {
      corpo.innerHTML = '<p class="muted" style="margin-top:12px">Nenhuma alteração ainda. Mude o status, a direção ou a manutenção de uma câmera.</p>';
    } else {
      const t = document.createElement("table");
      t.innerHTML = "<thead><tr><th>Quando</th><th>Usuário</th><th>Câmera</th><th>Campo</th><th>De</th><th>Para</th></tr></thead><tbody></tbody>";
      auditoria.forEach((r) => {
        const tr = document.createElement("tr");
        [r.quando.toLocaleTimeString("pt-BR"), r.usuario, r.camera, r.campo, r.de, r.para].forEach((v) => {
          const td = document.createElement("td"); td.textContent = v; tr.appendChild(td);
        });
        t.tBodies[0].appendChild(tr);
      });
      corpo.innerHTML = "";
      corpo.appendChild(t);
    }
    $("auditoria").hidden = false;
  });
  $("auditoria").addEventListener("click", (e) => { if (e.target === $("auditoria") || e.target.hasAttribute("data-fechar")) $("auditoria").hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("auditoria").hidden = true; });

  $("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    perfil = $("login-perfil").value;
    $("login").hidden = true;
    $("app").hidden = false;
    $("usuario").textContent = "demo · " + PERFIS[perfil].nome;
    $("btn-auditoria").hidden = !PERFIS[perfil].auditoria;
    if (!mapa) iniciarMapa(); else { reajustar(); atualizarTudo(); }
  });
  $("btn-sair").addEventListener("click", () => {
    selecionada = null;
    $("painel").hidden = true;
    $("app").hidden = true;
    $("login").hidden = false;
  });

  /* ---------- Vídeo sintético ---------- */
  const cv = $("video"), ctx = cv.getContext("2d");
  function hash(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); }
  function ruido(alpha) {
    const img = ctx.createImageData(160, 90);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = alpha;
    }
    return img;
  }
  const tela = document.createElement("canvas"); tela.width = 160; tela.height = 90;
  const tctx = tela.getContext("2d");

  function quadro(t) {
    requestAnimationFrame(quadro);
    if ($("painel").hidden || !selecionada) return;
    const c = cam(selecionada);
    const W = cv.width, H = cv.height, s = hash(c.id);
    if (c.status === "offline") {
      tctx.putImageData(ruido(255), 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tela, 0, 0, W, H);
      faixa("SEM SINAL", "#ef4444", c);
      return;
    }
    // Cena: céu, chão em perspectiva, prédio
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#26313f"); g.addColorStop(0.45, "#3a4552"); g.addColorStop(0.46, "#4b4f55"); g.addColorStop(1, "#2a2d31");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#59616b"; ctx.fillRect(40 + (s % 200), 60, 180, 110);
    ctx.fillStyle = "#6f7782";
    for (let i = 0; i < 6; i++) ctx.fillRect(55 + (s % 200) + i * 28, 80, 16, 22);
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 2;
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 30, 166); ctx.lineTo(W / 2 + i * 170, H); ctx.stroke(); }
    // Objetos em movimento (só se não estiver em manutenção)
    const tt = c.status === "manutencao" ? 0 : t / 1000;
    const px = ((tt * (30 + (s % 25)) + s) % (W + 80)) - 40;
    ctx.fillStyle = "#c9b48a"; ctx.fillRect(px, 230, 14, 34); ctx.beginPath(); ctx.arc(px + 7, 224, 7, 0, 7); ctx.fill();
    const vx = W - (((tt * (70 + (s % 40)) + s * 3) % (W + 160)) - 80);
    ctx.fillStyle = "#8aa4c8"; ctx.fillRect(vx, 290, 90, 34); ctx.fillStyle = "#1b2430"; ctx.fillRect(vx + 12, 280, 60, 16);
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(vx + 20, 326, 9, 0, 7); ctx.arc(vx + 70, 326, 9, 0, 7); ctx.fill();
    // Grão
    tctx.putImageData(ruido(18), 0, 0);
    ctx.drawImage(tela, 0, 0, W, H);
    if (c.status === "manutencao") faixa("EM MANUTENÇÃO · IMAGEM CONGELADA", "#f59e0b", c);
    else faixa(null, null, c);
  }
  function faixa(msg, cor, c) {
    const W = cv.width, H = cv.height;
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, 0, W, 28); ctx.fillRect(0, H - 24, W, 24);
    ctx.font = "bold 14px monospace"; ctx.fillStyle = "#fff";
    ctx.fillText(c.id + "  " + c.nome, 10, 19);
    const agora = new Date().toLocaleString("pt-BR");
    ctx.fillText(agora, W - ctx.measureText(agora).width - 10, 19);
    ctx.font = "11px monospace"; ctx.fillStyle = "#cbd5e1";
    ctx.fillText("DEMONSTRAÇÃO · imagem sintética gerada no navegador", 10, H - 8);
    if (!msg) {
      ctx.fillStyle = Math.floor(Date.now() / 600) % 2 ? "#ef4444" : "#7f1d1d";
      ctx.beginPath(); ctx.arc(W - 62, H - 12, 5, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 11px monospace"; ctx.fillText("AO VIVO", W - 52, H - 8);
    } else {
      ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(0, H / 2 - 22, W, 44);
      ctx.fillStyle = cor; ctx.font = "bold 20px monospace";
      ctx.fillText(msg, (W - ctx.measureText(msg).width) / 2, H / 2 + 7);
    }
  }
  requestAnimationFrame(quadro);
})();
