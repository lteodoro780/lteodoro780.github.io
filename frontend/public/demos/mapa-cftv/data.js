// Dados 100% fictícios. Coordenadas em metros a partir de uma origem
// inventada (o app converte para longitude/latitude perto de 0,0).
// IPs da faixa 192.0.2.0/24, reservada para documentação.

window.DEMO_DATA = {
  origin: { lon: 0.0, lat: 0.0 },

  // Limite do campus fictício (área analisada nos pontos cegos)
  campus: [[0, 0], [330, 0], [330, 230], [0, 230]],

  // Prédios do campus: altura em metros (usada no modo 3D)
  predios: [
    { nome: "Bloco Administrativo", altura: 9, pts: [[20, 125], [105, 125], [105, 180], [20, 180]] },
    { nome: "Refeitório", altura: 5, pts: [[125, 150], [172, 150], [172, 188], [125, 188]] },
    { nome: "Bloco Operacional", altura: 11, pts: [[200, 130], [295, 130], [295, 188], [200, 188]] },
    { nome: "Almoxarifado", altura: 7, pts: [[215, 18], [287, 18], [287, 64], [215, 64]] },
    { nome: "Portaria", altura: 4, pts: [[18, 8], [46, 8], [46, 28], [18, 28]] },
  ],

  vias: [
    { largura: 9, pts: [[-10, 92], [340, 92]] },
    { largura: 7, pts: [[152, -10], [152, 92]] },
    { largura: 6, pts: [[60, 92], [60, 125]] },
    { largura: 6, pts: [[250, 64], [250, 92]] },
  ],
  estacionamentos: [[[62, 8], [138, 8], [138, 66], [62, 66]]],
  verdes: [
    [[165, 8], [205, 8], [205, 72], [165, 72]],
    [[110, 100], [190, 100], [190, 140], [110, 140]],
  ],
  agua: [[[300, 98], [318, 102], [322, 120], [310, 128], [298, 116]]],

  setores: ["Acesso", "Estacionamento", "Administrativo", "Vias internas", "Operacional", "Perímetro"],

  cameras: [
    { id: "CAM-DEMO-01", nome: "Portão principal", setor: "Acesso", modelo: "DS-2CDXXXX", x: 34, y: 40, direcao: 20, fov: 80, alcance: 45, util: 70, status: "operacional", ip: "192.0.2.10", recursos: ["Pessoas", "Veículos"], manutencao: "2027-02-10", interna: false },
    { id: "CAM-DEMO-02", nome: "Estacionamento", setor: "Estacionamento", modelo: "DS-2CDXXXX", x: 100, y: 74, direcao: 180, fov: 100, alcance: 40, util: 70, status: "operacional", ip: "192.0.2.11", recursos: ["Pessoas"], manutencao: "2027-03-05", interna: false },
    { id: "CAM-DEMO-03", nome: "Fachada administrativa", setor: "Administrativo", modelo: "DS-2CDXXXX", x: 62, y: 118, direcao: 160, fov: 100, alcance: 35, util: 70, status: "offline", ip: "192.0.2.12", recursos: ["Pessoas"], manutencao: "", interna: false },
    { id: "CAM-DEMO-04", nome: "Via central", setor: "Vias internas", modelo: "DS-2DEXXXX", x: 152, y: 97, direcao: 265, fov: 70, alcance: 70, util: 60, status: "manutencao", ip: "192.0.2.13", recursos: ["Veículos"], manutencao: "2026-12-28", interna: false },
    { id: "CAM-DEMO-05", nome: "Almoxarifado", setor: "Operacional", modelo: "DS-2CDXXXX", x: 208, y: 40, direcao: 250, fov: 75, alcance: 45, util: 70, status: "operacional", ip: "192.0.2.14", recursos: ["Pessoas", "Veículos"], manutencao: "2027-01-20", interna: false },
    { id: "CAM-DEMO-06", nome: "Pátio operacional", setor: "Operacional", modelo: "DS-2CDXXXX", x: 246, y: 122, direcao: 200, fov: 90, alcance: 45, util: 70, status: "desativada", ip: "192.0.2.15", recursos: [], manutencao: "", interna: false },
    { id: "CAM-DEMO-07", nome: "Lagoa / muro leste", setor: "Perímetro", modelo: "DS-2CDXXXX", x: 318, y: 86, direcao: 300, fov: 70, alcance: 60, util: 65, status: "operacional", ip: "192.0.2.16", recursos: ["Pessoas"], manutencao: "2027-02-28", interna: false },
    { id: "CAM-DEMO-08", nome: "Refeitório (interna)", setor: "Administrativo", modelo: "DS-2CDXXXX", x: 129, y: 169, direcao: 90, fov: 110, alcance: 40, util: 75, status: "operacional", ip: "192.0.2.17", recursos: ["Pessoas"], manutencao: "", interna: true },
    { id: "CAM-DEMO-09", nome: "Galpão operacional (interna)", setor: "Operacional", modelo: "DS-2CDXXXX", x: 204, y: 160, direcao: 95, fov: 90, alcance: 70, util: 70, status: "operacional", ip: "192.0.2.18", recursos: ["Pessoas"], manutencao: "2027-04-15", interna: true },
  ],
};
