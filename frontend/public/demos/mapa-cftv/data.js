// Dados 100% fictícios. Coordenadas em metros a partir de uma origem
// inventada; o app converte para longitude/latitude perto de 0,0.
// IPs da faixa 192.0.2.0/24 (reservada para documentação).

window.DEMO_DATA = {
  origin: { lon: 0.0, lat: 0.0 },
  escala: 0.5,

  // Área que deveria ser vigiada (usada na análise de pontos cegos)
  areaInteresse: [[-40, -30], [660, -30], [660, 430], [-40, 430]],

  predios: [
    { nome: "Bloco Administrativo", pts: [[40, 250], [210, 250], [210, 360], [40, 360]] },
    { nome: "Bloco Operacional", pts: [[400, 260], [590, 260], [590, 370], [400, 370]] },
    { nome: "Almoxarifado", pts: [[430, 40], [570, 40], [570, 130], [430, 130]] },
    { nome: "Portaria", pts: [[40, 20], [95, 20], [95, 60], [40, 60]] },
    { nome: "Refeitório", pts: [[250, 300], [340, 300], [340, 370], [250, 370]] },
  ],

  vias: [
    [[-80, 180], [700, 180]],
    [[300, -60], [300, 180]],
    [[300, 180], [300, 260]],
    [[120, 180], [120, 250]],
    [[500, 130], [500, 180]],
    [[500, 180], [500, 260]],
  ],

  estacionamentos: [
    { pts: [[130, 20], [270, 20], [270, 130], [130, 130]] },
  ],

  verdes: [
    { pts: [[330, 20], [410, 20], [410, 140], [330, 140]] },
    { pts: [[220, 210], [380, 210], [380, 250], [220, 250]] },
  ],

  agua: [
    { pts: [[600, 190], [650, 200], [660, 240], [630, 255], [598, 230]] },
  ],

  muro: [[-40, -30], [660, -30], [660, 430], [-40, 430], [-40, -30]],

  cameras: [
    { id: "CAM-DEMO-01", nome: "Portão principal", setor: "Acesso", modelo: "Bullet 4 MP", x: 70, y: 70, direcao: 20, fov: 80, alcance: 60, status: "operacional", ip: "192.0.2.11", nvr: "NVR-DEMO-01", canal: "01", manutencao: "2027-02-10", observacao: "Cobre a entrada de veículos e pedestres." },
    { id: "CAM-DEMO-02", nome: "Estacionamento", setor: "Externo", modelo: "Bullet 4 MP", x: 140, y: 140, direcao: 115, fov: 95, alcance: 75, status: "operacional", ip: "192.0.2.12", nvr: "NVR-DEMO-01", canal: "02", manutencao: "2027-03-05", observacao: "Vagas e circulação do estacionamento." },
    { id: "CAM-DEMO-03", nome: "Fachada administrativa", setor: "Administrativo", modelo: "Dome 2 MP", x: 125, y: 240, direcao: 180, fov: 100, alcance: 45, status: "offline", ip: "192.0.2.13", nvr: "NVR-DEMO-01", canal: "03", manutencao: "", observacao: "Sem sinal desde a última vistoria (simulado)." },
    { id: "CAM-DEMO-04", nome: "Via central oeste", setor: "Externo", modelo: "Speed Dome", x: 230, y: 185, direcao: 270, fov: 70, alcance: 95, status: "operacional", ip: "192.0.2.14", nvr: "NVR-DEMO-02", canal: "01", manutencao: "2027-01-20", observacao: "Acompanha a via principal no sentido oeste." },
    { id: "CAM-DEMO-05", nome: "Almoxarifado", setor: "Operacional", modelo: "Bullet 4 MP", x: 425, y: 85, direcao: 270, fov: 75, alcance: 60, status: "manutencao", ip: "192.0.2.15", nvr: "NVR-DEMO-02", canal: "02", manutencao: "2026-12-28", observacao: "Lente com umidade; troca agendada (simulado)." },
    { id: "CAM-DEMO-06", nome: "Pátio operacional", setor: "Operacional", modelo: "Bullet 4 MP", x: 500, y: 255, direcao: 190, fov: 90, alcance: 70, status: "operacional", ip: "192.0.2.16", nvr: "NVR-DEMO-02", canal: "03", manutencao: "2027-04-15", observacao: "Docas e acesso ao bloco operacional." },
    { id: "CAM-DEMO-07", nome: "Lagoa / muro leste", setor: "Perímetro", modelo: "Bullet 8 MP", x: 640, y: 160, direcao: 325, fov: 60, alcance: 110, status: "operacional", ip: "192.0.2.17", nvr: "NVR-DEMO-02", canal: "04", manutencao: "2027-02-28", observacao: "Perímetro leste e lagoa." },
    { id: "CAM-DEMO-08", nome: "Refeitório", setor: "Administrativo", modelo: "Dome 2 MP", x: 295, y: 295, direcao: 180, fov: 110, alcance: 40, status: "operacional", ip: "192.0.2.18", nvr: "NVR-DEMO-01", canal: "04", manutencao: "", observacao: "Entrada do refeitório. Sem data de manutenção cadastrada." },
  ],
};
