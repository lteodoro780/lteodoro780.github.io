// Projetos públicos do GitHub. Sem URLs de sistemas internos ou métricas institucionais.
export const TECHNICAL_PROJECTS = [
  {
    id: "tluizlabs",
    name: "TLuizLabs",
    category: "Infraestrutura",
    status: "Documentação pública",
    kicker: "LINUX / REDES / AUTOMAÇÃO",
    description: "Registros técnicos de administração Linux, integração com Active Directory, automação de implantação e estudos de redes. O repositório usa exemplos adaptados e não expõe configurações institucionais no portfólio.",
    stack: ["Linux", "AD / GPO", "Bash", "Redes"],
    repo: "https://github.com/lteodoro780/tluizlabs",
    documentation: "https://github.com/lteodoro780/tluizlabs/tree/main/kubuntu-enterprise",
    evidence: [
      "Implantação e padronização de estações Linux",
      "Integração de estações com serviços de domínio",
      "Diagnóstico de configurações e conectividade",
    ],
  },
  {
    id: "infra-labs",
    name: "Infra TI Labs",
    category: "Laboratórios",
    status: "Laboratórios documentados",
    kicker: "LINUX / MONITORAMENTO / ITSM",
    description: "Coleção de estudos práticos e exemplos sanitizados em infraestrutura: Linux, Windows Server, redes, virtualização, GLPI, OCS Inventory, Zabbix e automações.",
    stack: ["Zabbix", "GLPI / OCS", "Docker", "XCP-ng"],
    repo: "https://github.com/lteodoro780/infra-ti-labs",
    documentation: "https://github.com/lteodoro780/infra-ti-labs#readme",
    evidence: [
      "Anotações de configuração e troubleshooting",
      "Integração de ferramentas de suporte e inventário",
      "Exemplos e práticas de sanitização",
    ],
  },
  {
    id: "hermes",
    name: "HERMES Security Portable",
    category: "IA local",
    status: "Projeto aberto",
    kicker: "IA LOCAL / SUPORTE DEFENSIVO",
    description: "Assistente portátil para diagnóstico defensivo de infraestrutura, uso offline e consulta a uma base local de conhecimento. Possui monitoramento da própria máquina e não executa correções automáticas.",
    stack: ["Python", "llama.cpp", "SQLite", "Offline-first"],
    repo: "https://github.com/lteodoro780/hermes-security-portable",
    documentation: "https://github.com/lteodoro780/hermes-security-portable#readme",
    evidence: [
      "Chat local com modelo GGUF opcional",
      "Diagnóstico de rede e hardware",
      "Histórico, alertas e backup local",
    ],
  },
  {
    id: "lamina-rubra",
    name: "Lamina Rubra",
    category: "Jogos",
    status: "Release pública",
    kicker: "KOTLIN / LIBGDX / ENGENHARIA REVERSA",
    description: "Motor escrito do zero que roda um jogo J2ME de 2007 nativamente em Windows, Linux e Android, lendo o arquivo original do jogador. Modo clássico fiel ao celular e remaster em 1080p. O pacote não inclui nada do jogo original.",
    stack: ["Kotlin", "libGDX", "Java 21", "Android"],
    repo: "https://github.com/lteodoro780/lamina-rubra",
    documentation: "https://github.com/lteodoro780/lamina-rubra#readme",
    evidence: [
      "Instaladores para Windows, AppImage para Linux e APK para Android",
      "Física, IA dos inimigos e menus reconstruídos a partir do jogo original",
      "Remaster com interface nova, controles remapeáveis e 26 conquistas",
    ],
  },
];

export const TECHNICAL_CATEGORIES = ["Todos", "IA local", "Infraestrutura", "Laboratórios", "Jogos"];
