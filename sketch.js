// Chat de recomendação de carros em p5.js.
// Este arquivo é compatível com o p5.js Web Editor (cole tudo em sketch.js).

// Variáveis globais para elementos da interface criados pelo p5.js.
let mainContainer;
let chatBox;
let inputField;
let sendButton;

// Perguntas iniciais para entender o usuário.
const questions = [
  "O que mais importa para você em um carro? (ex.: economia, emoção, status, conforto)",
  "Como é seu estilo de vida e uso diário do carro?",
  "Prefere tecnologia de ponta ou algo mais simples e racional?",
  "Fale sobre o que você sente quando dirige: gosta de esportividade ou tranquilidade?"
];

let currentQuestionIndex = 0;

// Perfil do usuário por categoria (evolui ao longo da conversa).
const userProfile = {
  racional: 0,
  emocional: 0,
  conforto: 0,
  esportivo: 0,
  tecnologia: 0,
  status: 0
};

// Mapa de sinônimos e frases associadas às categorias (com pesos).
const traitLexicon = {
  racional: [
    {
      weight: 2,
      phrases: [
        "economia",
        "economico",
        "barato",
        "custo beneficio",
        "custo-beneficio",
        "manutencao baixa",
        "seguro barato",
        "confiavel",
        "duravel",
        "revenda",
        "pouco consumo",
        "consumo baixo",
        "gasto baixo",
        "racional"
      ]
    },
    {
      weight: 1,
      phrases: ["dia a dia", "cidade", "praticidade", "autonomia", "simples"]
    }
  ],
  emocional: [
    {
      weight: 2,
      phrases: [
        "amor",
        "apaixon",
        "sonho",
        "estilo",
        "design",
        "carisma",
        "personalidade",
        "me encanta",
        "me anima",
        "emocao",
        "impacto visual"
      ]
    },
    {
      weight: 1,
      phrases: ["prazer", "divertido", "gostoso de dirigir", "marcante"]
    }
  ],
  conforto: [
    {
      weight: 2,
      phrases: [
        "confort",
        "macio",
        "silencioso",
        "espacoso",
        "familia",
        "viagem",
        "porta malas",
        "porta-malas",
        "relax",
        "suspensao macia",
        "interior aconchegante"
      ]
    },
    {
      weight: 1,
      phrases: ["comodidade", "bem estar", "tranquilo", "suave"]
    }
  ],
  esportivo: [
    {
      weight: 2,
      phrases: [
        "esport",
        "veloc",
        "potente",
        "turbo",
        "acelera",
        "desempenho",
        "arrancada",
        "agilidade",
        "direcao firme",
        "pista",
        "performance",
        "fun to drive",
        "fast"
      ]
    },
    {
      weight: 1,
      phrases: ["emocionante", "dinamico", "vivo", "resposta rapida"]
    }
  ],
  tecnologia: [
    {
      weight: 2,
      phrases: [
        "tecnolog",
        "conectividade",
        "tela",
        "assistente",
        "sensor",
        "piloto",
        "assistencia",
        "app",
        "carregamento",
        "hibrido",
        "eletrico",
        "autonomo",
        "digital"
      ]
    },
    {
      weight: 1,
      phrases: ["inovacao", "moderno", "infotainment", "wireless"]
    }
  ],
  status: [
    {
      weight: 2,
      phrases: [
        "status",
        "luxo",
        "premium",
        "sofistic",
        "imponente",
        "marca forte",
        "imagem",
        "prestigio",
        "executivo",
        "topo de linha",
        "chamar atencao",
        "exclusivo"
      ]
    },
    {
      weight: 1,
      phrases: ["elegante", "refinado", "classe"]
    }
  ]
};

// Estado do fluxo com memória explícita da conversa.
const conversationState = {
  mode: "discovery",
  listCooldown: false,
  lastRecommendations: [],
  lastIntent: null,
  lastPriceBracket: null,
  awaitingRecommendationConsent: false,
  awaitingPremiumClarification: false,
  premiumConfirmed: false,
  awaitingListRefreshConsent: false,
  pendingIntent: null
};
let lastTopCars = [];
let currentRecommendation = null;

// Base de carros com nome, preço, traits e detalhes para explicações.
const cars = [
  {
    name: "Fiat Mobi Like",
    price: 69900,
    priceBracket: "cheap",
    traits: ["racional"],
    description: "Hatch urbano simples e econômico.",
    pros: ["Baixo custo de manutenção", "Fácil de estacionar"],
    cons: ["Espaço interno limitado"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Renault Kwid Zen",
    price: 74900,
    priceBracket: "cheap",
    traits: ["racional"],
    description: "Compacto voltado para economia no dia a dia.",
    pros: ["Consumo baixo", "Seguro acessível"],
    cons: ["Acabamento simples"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Chevrolet Onix LT",
    price: 86900,
    priceBracket: "cheap",
    traits: ["racional", "tecnologia"],
    description: "Hatch equilibrado com boa conectividade.",
    pros: ["Conectividade moderna", "Boa revenda"],
    cons: ["Suspensão mais firme"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Hyundai HB20 Comfort",
    price: 89900,
    priceBracket: "cheap",
    traits: ["racional", "emocional"],
    description: "Hatch compacto com design marcante.",
    pros: ["Estilo agradável", "Confiável"],
    cons: ["Porta-malas pequeno"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Volkswagen Polo TSI",
    price: 104900,
    priceBracket: "cheap",
    traits: ["racional", "tecnologia"],
    description: "Hatch com boa performance e tecnologia.",
    pros: ["Motor eficiente", "Dirigibilidade boa"],
    cons: ["Pacotes opcionais caros"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Fiat Argo Drive",
    price: 82900,
    priceBracket: "cheap",
    traits: ["racional", "emocional"],
    description: "Hatch compacto de boa relação custo-benefício.",
    pros: ["Boa dirigibilidade", "Manutenção acessível"],
    cons: ["Equipamentos limitados nas versões básicas"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Toyota Yaris Hatch",
    price: 104000,
    priceBracket: "cheap",
    traits: ["racional", "conforto"],
    description: "Hatch confiável com foco em suavidade.",
    pros: ["Confiabilidade Toyota", "Conforto ao rodar"],
    cons: ["Desempenho moderado"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Fiat Pulse Audace",
    price: 119900,
    priceBracket: "cheap",
    traits: ["conforto", "emocional"],
    description: "SUV compacto com bom pacote urbano.",
    pros: ["Posição de dirigir alta", "Estilo jovem"],
    cons: ["Consumo urbano moderado"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Nissan Kicks Advance",
    price: 124900,
    priceBracket: "mid",
    traits: ["conforto", "racional"],
    description: "SUV compacto confortável para família.",
    pros: ["Conforto em viagens", "Boa confiabilidade"],
    cons: ["Desempenho mais contido"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Hyundai Creta Comfort",
    price: 136900,
    priceBracket: "mid",
    traits: ["conforto", "racional"],
    description: "SUV compacto com boa ergonomia e espaço.",
    pros: ["Boa posição de dirigir", "Espaço interno"],
    cons: ["Consumo urbano mediano"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Volkswagen T-Cross 200",
    price: 137900,
    priceBracket: "mid",
    traits: ["conforto", "tecnologia"],
    description: "SUV compacto com conectividade moderna.",
    pros: ["Boa revenda", "Motor eficiente"],
    cons: ["Acabamento interno simples"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Honda HR-V Touring",
    price: 171900,
    priceBracket: "mid",
    traits: ["conforto", "racional", "emocional"],
    description: "SUV compacto confortável e confiável.",
    pros: ["Confiabilidade", "Cabine agradável"],
    cons: ["Aceleração moderada"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Jeep Compass Limited",
    price: 214900,
    priceBracket: "mid",
    traits: ["conforto", "status", "racional"],
    description: "SUV equilibrado, confortável e versátil.",
    pros: ["Espaço interno", "Conforto em viagens"],
    cons: ["Consumo urbano moderado"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Toyota Corolla Hybrid",
    price: 189900,
    priceBracket: "mid",
    traits: ["racional", "conforto", "tecnologia"],
    description: "Sedã híbrido confiável e econômico para o dia a dia.",
    pros: ["Baixo consumo", "Boa reputação de confiabilidade"],
    cons: ["Desempenho mais contido"],
    powertrain: "hibrido",
    premium: false
  },
  {
    name: "Nissan Sentra Advance",
    price: 152900,
    priceBracket: "mid",
    traits: ["conforto", "racional"],
    description: "Sedã com foco em conforto e espaço.",
    pros: ["Conforto ao rodar", "Espaço interno"],
    cons: ["Consumo urbano mediano"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Honda Civic e:HEV",
    price: 244900,
    priceBracket: "mid",
    traits: ["tecnologia", "conforto", "status"],
    description: "Sedã híbrido sofisticado e eficiente.",
    pros: ["Condução suave", "Tecnologia embarcada"],
    cons: ["Preço mais alto"],
    powertrain: "hibrido",
    premium: false
  },
  {
    name: "BYD Dolphin",
    price: 149900,
    priceBracket: "mid",
    traits: ["tecnologia", "racional", "conforto"],
    description: "Elétrico compacto com bom pacote tecnológico.",
    pros: ["Custo por km baixo", "Equipamentos modernos"],
    cons: ["Menor espaço no porta-malas"],
    powertrain: "eletrico",
    premium: false
  },
  {
    name: "BYD Yuan Plus",
    price: 229900,
    priceBracket: "mid",
    traits: ["tecnologia", "conforto", "status"],
    description: "SUV elétrico com boa autonomia e refinamento.",
    pros: ["Autonomia sólida", "Acabamento moderno"],
    cons: ["Rede de recarga depende da região"],
    powertrain: "eletrico",
    premium: false
  },
  {
    name: "Chevrolet Tracker Premier",
    price: 159900,
    priceBracket: "mid",
    traits: ["conforto", "tecnologia", "racional"],
    description: "SUV compacto com boa conectividade.",
    pros: ["Infotainment completo", "Boa revenda"],
    cons: ["Espaço traseiro mediano"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Toyota Corolla Cross XRX",
    price: 196900,
    priceBracket: "mid",
    traits: ["conforto", "racional", "status"],
    description: "SUV médio equilibrado e confiável.",
    pros: ["Confiabilidade Toyota", "Boa ergonomia"],
    cons: ["Acabamento simples no segmento"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Volkswagen Taos Highline",
    price: 201900,
    priceBracket: "mid",
    traits: ["conforto", "tecnologia", "status"],
    description: "SUV médio com bom desempenho e espaço.",
    pros: ["Espaço interno", "Motor eficiente"],
    cons: ["Suspensão firme"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Peugeot 2008 Allure",
    price: 149900,
    priceBracket: "mid",
    traits: ["emocional", "conforto"],
    description: "SUV compacto com design distinto.",
    pros: ["Design diferenciado", "Boa ergonomia"],
    cons: ["Revenda mais lenta"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Renault Duster Iconic",
    price: 141900,
    priceBracket: "mid",
    traits: ["conforto", "racional"],
    description: "SUV robusto e espaçoso.",
    pros: ["Espaço interno", "Suspensão confortável"],
    cons: ["Acabamento simples"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Chevrolet Cruze LT",
    price: 144900,
    priceBracket: "mid",
    traits: ["conforto", "tecnologia"],
    description: "Sedã médio com bom equilíbrio.",
    pros: ["Conforto ao rodar", "Boa tecnologia"],
    cons: ["Consumo urbano mediano"],
    powertrain: "combustao",
    premium: false
  },
  {
    name: "Tesla Model 3",
    price: 279900,
    priceBracket: "premium",
    traits: ["tecnologia", "racional", "status"],
    description: "Sedã elétrico focado em inovação e eficiência.",
    pros: ["Autonomia competitiva", "Tecnologia embarcada avançada"],
    cons: ["Infraestrutura de recarga pode variar"],
    powertrain: "eletrico",
    premium: true
  },
  {
    name: "Volkswagen Golf GTI",
    price: 289900,
    priceBracket: "premium",
    traits: ["esportivo", "emocional", "tecnologia"],
    description: "Hatch esportivo com excelente resposta ao volante.",
    pros: ["Performance empolgante", "Boa tecnologia embarcada"],
    cons: ["Preço elevado para o segmento"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Audi A3 Sedan",
    price: 269900,
    priceBracket: "premium",
    traits: ["status", "tecnologia", "conforto"],
    description: "Sedã premium refinado e conectado.",
    pros: ["Acabamento sofisticado", "Imagem de marca forte"],
    cons: ["Itens opcionais podem encarecer"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "BMW Série 3 M Sport",
    price: 359900,
    priceBracket: "premium",
    traits: ["esportivo", "status", "emocional"],
    description: "Sedã premium com foco em dirigibilidade e imagem.",
    pros: ["Direção precisa", "Marca valorizada"],
    cons: ["Manutenção mais cara"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Mercedes-Benz CLA 250",
    price: 339900,
    priceBracket: "premium",
    traits: ["status", "emocional", "tecnologia"],
    description: "Sedã cupê com apelo visual e tecnologia.",
    pros: ["Design marcante", "Tecnologia avançada"],
    cons: ["Espaço traseiro limitado"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "BMW 5 Series",
    price: 489900,
    priceBracket: "luxury",
    traits: ["status", "conforto", "tecnologia"],
    description: "Sedã executivo com foco em conforto e presença.",
    pros: ["Conforto premium", "Dirigibilidade refinada"],
    cons: ["Custo de manutenção elevado"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Mercedes-Benz C-Class",
    price: 379900,
    priceBracket: "premium",
    traits: ["status", "conforto", "tecnologia"],
    description: "Sedã premium equilibrado e sofisticado.",
    pros: ["Acabamento refinado", "Conectividade"],
    cons: ["Pacotes opcionais caros"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Lexus ES",
    price: 429900,
    priceBracket: "premium",
    traits: ["conforto", "status", "racional"],
    description: "Sedã premium com foco em conforto e suavidade.",
    pros: ["Condução suave", "Confiabilidade"],
    cons: ["Design conservador"],
    powertrain: "hibrido",
    premium: true
  },
  {
    name: "Porsche Macan",
    price: 549900,
    priceBracket: "luxury",
    traits: ["esportivo", "status", "emocional"],
    description: "SUV esportivo com foco em performance.",
    pros: ["Dirigibilidade esportiva", "Prestígio"],
    cons: ["Preço alto"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Audi A6",
    price: 579900,
    priceBracket: "luxury",
    traits: ["status", "conforto", "tecnologia"],
    description: "Sedã premium focado em conforto e tecnologia.",
    pros: ["Silêncio a bordo", "Tecnologia embarcada"],
    cons: ["Manutenção cara"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Mercedes-Benz E-Class",
    price: 599900,
    priceBracket: "luxury",
    traits: ["status", "conforto", "tecnologia"],
    description: "Sedã executivo com alto padrão de luxo.",
    pros: ["Conforto superior", "Tecnologia avançada"],
    cons: ["Preço elevado"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Lexus RX",
    price: 599900,
    priceBracket: "luxury",
    traits: ["conforto", "status", "tecnologia"],
    description: "SUV premium com foco em refinamento.",
    pros: ["Conforto elevado", "Acabamento sofisticado"],
    cons: ["Preço alto"],
    powertrain: "hibrido",
    premium: true
  },
  {
    name: "Volvo XC90",
    price: 649900,
    priceBracket: "luxury",
    traits: ["conforto", "status", "tecnologia"],
    description: "SUV premium espaçoso e seguro.",
    pros: ["Segurança exemplar", "Espaço interno"],
    cons: ["Consumo mais alto"],
    powertrain: "hibrido",
    premium: true
  },
  {
    name: "BMW X5",
    price: 689900,
    priceBracket: "luxury",
    traits: ["status", "conforto", "tecnologia"],
    description: "SUV grande com alto nível de luxo e potência.",
    pros: ["Espaço e conforto", "Imagem forte"],
    cons: ["Consumo elevado"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Audi Q7",
    price: 699900,
    priceBracket: "luxury",
    traits: ["status", "conforto", "tecnologia"],
    description: "SUV grande com espaço e luxo.",
    pros: ["Espaço interno amplo", "Imagem premium"],
    cons: ["Consumo alto"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Porsche Cayenne",
    price: 799900,
    priceBracket: "luxury",
    traits: ["esportivo", "status", "conforto"],
    description: "SUV de luxo com alto desempenho.",
    pros: ["Performance forte", "Conforto premium"],
    cons: ["Custo elevado"],
    powertrain: "combustao",
    premium: true
  },
  {
    name: "Tesla Model S",
    price: 799900,
    priceBracket: "luxury",
    traits: ["tecnologia", "status", "emocional"],
    description: "Elétrico premium de alto desempenho.",
    pros: ["Performance impressionante", "Tecnologia avançada"],
    cons: ["Preço elevado"],
    powertrain: "eletrico",
    premium: true
  },
  {
    name: "Toyota Hilux SRX",
    price: 289900,
    priceBracket: "premium",
    traits: ["status", "racional", "conforto"],
    description: "Picape robusta para trabalho e lazer.",
    pros: ["Durabilidade", "Boa revenda"],
    cons: ["Conforto menor que SUVs"],
    powertrain: "combustao",
    premium: true
  }
];

// Emojis associados a cada trait.
const traitEmojis = {
  racional: "📊",
  emocional: "💖",
  conforto: "🛋️",
  esportivo: "🏎️",
  tecnologia: "⚡",
  status: "💼"
};

// Função do p5.js para configurar os elementos.
function setup() {
  noCanvas();

  applyBaseStyles();

  // Cria a estrutura principal da interface.
  mainContainer = createElement("main");
  const title = createElement("h1", "Chat de recomendação de carros");
  const subtitle = createP(
    "Conte um pouco sobre seu estilo e preferências. Eu analiso seu perfil e sugiro o carro ideal."
  );
  subtitle.addClass("subtitle");

  chatBox = createDiv("");
  chatBox.id("chat");

  const controls = createDiv("");
  controls.id("controls");

  inputField = createInput("");
  inputField.attribute("placeholder", "Digite sua resposta ou pergunta...");
  inputField.parent(controls);

  sendButton = createButton("Enviar");
  sendButton.parent(controls);
  sendButton.mousePressed(handleSend);

  inputField.elt.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      handleSend();
    }
  });

  // Encadeia os elementos dentro do container principal.
  title.parent(mainContainer);
  subtitle.parent(mainContainer);
  chatBox.parent(mainContainer);
  controls.parent(mainContainer);

  // Mensagens iniciais do assistente.
  addBotMessage(
    "Olá! Vamos encontrar o carro perfeito para você. Responda algumas perguntas rápidas!"
  );
  addBotMessage(questions[currentQuestionIndex]);
}

// Injeta o CSS básico no documento.
function applyBaseStyles() {
  const css = `
    :root {
      --bg: #f7f7f7;
      --panel: #ffffff;
      --text: #2b2b2b;
      --muted: #6d6d6d;
      --accent: #3f7cff;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
      background: var(--bg);
      color: var(--text);
    }

    main {
      max-width: 780px;
      margin: 32px auto;
      padding: 0 20px 32px;
    }

    h1 {
      font-size: 28px;
      margin-bottom: 8px;
    }

    p.subtitle {
      color: var(--muted);
      margin-top: 0;
      margin-bottom: 24px;
    }

    #chat {
      background: var(--panel);
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      padding: 16px;
      height: 360px;
      overflow-y: auto;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
    }

    .message {
      margin-bottom: 12px;
      line-height: 1.5;
    }

    .message strong {
      display: inline-block;
      margin-right: 6px;
    }

    .message.user strong {
      color: var(--accent);
    }

    .message.bot strong {
      color: #333;
    }

    #controls {
      display: flex;
      gap: 12px;
      margin-top: 16px;
    }

    #controls input {
      flex: 1;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid #dadada;
      font-size: 16px;
    }

    #controls button {
      padding: 12px 18px;
      border-radius: 10px;
      border: none;
      background: var(--accent);
      color: white;
      font-size: 16px;
      cursor: pointer;
    }

    #controls button:hover {
      background: #3368d6;
    }
  `;

  const styleTag = createElement("style", css);
  styleTag.parent(document.head);
}

// Adiciona uma mensagem do usuário no chat.
function addUserMessage(text) {
  const message = createDiv(`<strong>Você:</strong> ${text}`);
  message.addClass("message user");
  message.parent(chatBox);
  autoScrollChat();
}

// Adiciona uma mensagem do bot no chat.
function addBotMessage(text) {
  const message = createDiv(`<strong>Assistente:</strong> ${text}`);
  message.addClass("message bot");
  message.parent(chatBox);
  autoScrollChat();
}

// Faz a rolagem automática do chat para a última mensagem.
function autoScrollChat() {
  chatBox.elt.scrollTop = chatBox.elt.scrollHeight;
}

// Normaliza o texto para melhorar a análise de palavras-chave.
function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, " ");
}

// Detecta respostas afirmativas para consentimento.
function isAffirmative(text) {
  return (
    text.includes("sim") ||
    text.includes("pode") ||
    text.includes("claro") ||
    text.includes("ok") ||
    text.includes("vamos") ||
    text.includes("por favor") ||
    text.includes("manda")
  );
}

// Detecta respostas negativas simples.
function isNegative(text) {
  return text.includes("nao") || text.includes("não") || text.includes("depois");
}

// Detecta termos de premium/alto padrão.
function mentionsPremium(text) {
  return (
    text.includes("premium") ||
    text.includes("mais caro") ||
    text.includes("mais cara") ||
    text.includes("mais caro") ||
    text.includes("alto padrao") ||
    text.includes("alto padrão") ||
    text.includes("luxo") ||
    text.includes("luxuoso") ||
    text.includes("mais caro") ||
    text.includes("mais caro") ||
    text.includes("higher-end") ||
    text.includes("mais exclusivo")
  );
}

// Detecta pedido explícito de novas recomendações.
function explicitRecommendationRequest(text) {
  return (
    text.includes("novas recomendacoes") ||
    text.includes("novas recomendações") ||
    text.includes("nova lista") ||
    text.includes("atualize a lista") ||
    text.includes("quero recomendacoes") ||
    text.includes("quero recomendações") ||
    text.includes("me recomenda")
  );
}

// Detecta quando o usuário quer só perguntas (modo question-only).
function wantsMoreQuestions(text) {
  return (
    text.includes("pergunte mais") ||
    text.includes("perguntas") ||
    text.includes("me conheca") ||
    text.includes("me conheça") ||
    text.includes("nao sabe o suficiente") ||
    text.includes("não sabe o suficiente")
  );
}

const discoveryQuestions = [
  "Qual é o principal uso no dia a dia: cidade, estrada ou misto?",
  "Você prioriza conforto, economia, tecnologia ou desempenho?",
  "Qual o tamanho ideal para você: compacto, médio ou mais espaçoso?",
  "Existe algum limite de orçamento que você considera confortável?",
  "Você costuma carregar família, bagagem ou mais passageiros?"
];

let discoveryQuestionIndex = 0;

function askDiscoveryQuestions(count = 2) {
  const questionsToAsk = [];
  for (let i = 0; i < count; i += 1) {
    questionsToAsk.push(
      discoveryQuestions[discoveryQuestionIndex % discoveryQuestions.length]
    );
    discoveryQuestionIndex += 1;
  }
  addBotMessage(questionsToAsk.join(" "));
}

const priceBracketOrder = ["cheap", "mid", "premium", "luxury"];

function getBracketIndex(bracket) {
  return priceBracketOrder.indexOf(bracket);
}

function getLowerBracket(bracket) {
  const index = getBracketIndex(bracket);
  return index > 0 ? priceBracketOrder[index - 1] : null;
}

function getHigherBracket(bracket) {
  const index = getBracketIndex(bracket);
  return index >= 0 && index < priceBracketOrder.length - 1
    ? priceBracketOrder[index + 1]
    : null;
}

function pickBestBracket(candidates) {
  const buckets = priceBracketOrder.map((bracket) => ({
    bracket,
    cars: candidates.filter((car) => car.priceBracket === bracket)
  }));
  const viable = buckets.filter((bucket) => bucket.cars.length >= 3);
  if (!viable.length) {
    return null;
  }
  viable.sort(
    (a, b) =>
      b.cars.reduce((sum, car) => sum + car.score, 0) -
      a.cars.reduce((sum, car) => sum + car.score, 0)
  );
  return viable[0].bracket;
}

function filterByBracket(candidates, bracket) {
  return candidates.filter((car) => car.priceBracket === bracket);
}

// Escapa termos para uso em expressões regulares simples.
function escapeRegex(term) {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Verifica se uma frase aparece de maneira flexível no texto.
function matchesPhrase(text, phrase) {
  if (phrase.includes(" ")) {
    return text.includes(phrase);
  }
  const base = escapeRegex(phrase);
  const regex =
    phrase.length <= 5
      ? new RegExp(`\\b${base}\\w*`, "i")
      : new RegExp(`\\b${base}\\b`, "i");
  return regex.test(text);
}

// Detecta ajustes explícitos do usuário ("mais conforto", "menos esportivo").
function detectRebalance(text) {
  const adjustments = {
    racional: 0,
    emocional: 0,
    conforto: 0,
    esportivo: 0,
    tecnologia: 0,
    status: 0
  };

  Object.entries(traitLexicon).forEach(([trait, groups]) => {
    groups.forEach((group) => {
      group.phrases.forEach((phrase) => {
        if (
          text.includes(`mais ${phrase}`) ||
          text.includes(`${phrase} mais`) ||
          text.includes(`prefiro ${phrase}`)
        ) {
          adjustments[trait] += 2;
        }
        if (
          text.includes(`menos ${phrase}`) ||
          text.includes(`nao ligo ${phrase}`) ||
          text.includes(`sem ${phrase}`)
        ) {
          adjustments[trait] -= 2;
        }
        if (matchesPhrase(text, phrase) && text.includes("prioridade")) {
          adjustments[trait] += 2;
        }
      });
    });
  });

  return adjustments;
}

// Analisa a mensagem do usuário e atualiza o perfil com pesos.
function analyzeMessage(message) {
  const normalized = normalizeText(message);
  const adjustments = detectRebalance(normalized);

  Object.entries(traitLexicon).forEach(([trait, groups]) => {
    groups.forEach((group) => {
      group.phrases.forEach((phrase) => {
        if (matchesPhrase(normalized, phrase)) {
          userProfile[trait] += group.weight;
        }
      });
    });
  });

  // Ajuste extra para negativas explícitas.
  Object.entries(traitLexicon).forEach(([trait, groups]) => {
    groups.forEach((group) => {
      group.phrases.forEach((phrase) => {
        if (
          normalized.includes(`nao ligo para ${phrase}`) ||
          normalized.includes(`nao quero ${phrase}`)
        ) {
          userProfile[trait] -= 2;
        }
      });
    });
  });

  // Aplica ajustes explícitos de priorização ("mais conforto", "menos esportivo").
  Object.entries(adjustments).forEach(([trait, value]) => {
    userProfile[trait] += value;
  });

  // Evita valores negativos exagerados para manter o perfil equilibrado.
  Object.keys(userProfile).forEach((trait) => {
    userProfile[trait] = Math.max(userProfile[trait], 0);
  });
}

// Retorna os traços dominantes do usuário.
function getDominantTraits(limit = 2) {
  return Object.entries(userProfile)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([trait]) => trait);
}

// Calcula o score de cada carro conforme o perfil do usuário.
function getCarScores() {
  const dominantTraits = getDominantTraits(3);
  return cars.map((car) => {
    const baseScore = car.traits.reduce(
      (acc, trait) => acc + userProfile[trait],
      0
    );
    const bonus = car.traits.some((trait) => dominantTraits.includes(trait))
      ? 2
      : 0;
    const premiumBoost = conversationState.premiumConfirmed && car.premium ? 4 : 0;
    const premiumPenalty = conversationState.premiumConfirmed && !car.premium ? -2 : 0;
    return { ...car, score: baseScore + bonus + premiumBoost + premiumPenalty };
  });
}

// Formata o preço em reais.
function formatPrice(price) {
  return price.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// Retorna uma string com os emojis e traits.
function formatTraitList(traits) {
  return traits.map((trait) => `${traitEmojis[trait]} ${trait}`).join(", ");
}

// Encontra carros mencionados no texto (pelo nome).
function findCarsInMessage(text) {
  const normalized = normalizeText(text);
  return cars.filter((car) =>
    normalized.includes(normalizeText(car.name))
  );
}

// Monta a explicação do porquê o carro combina com o usuário.
function buildExplanation(car) {
  const sharedTraits = car.traits
    .filter((trait) => userProfile[trait] > 0)
    .sort((a, b) => userProfile[b] - userProfile[a]);
  const highlightTraits = sharedTraits.slice(0, 2);
  const traitText = highlightTraits.length
    ? formatTraitList(highlightTraits)
    : formatTraitList(car.traits);

  return `Ele combina com seu perfil porque valoriza ${traitText}.`;
}

// Retorna as melhores recomendações (top 3).
function getTopRecommendations() {
  return getCarScores().sort((a, b) => b.score - a.score).slice(0, 3);
}

// Normaliza as recomendações para comparação por nome.
function toNameList(list) {
  return list.map((car) => car.name);
}

// Garante que a lista tenha ao menos 1 carro diferente da última recomendação.
function enforceVariation(candidates) {
  const previous = conversationState.lastRecommendations;
  if (!previous.length) {
    return candidates;
  }
  const filtered = candidates.filter(
    (car) => !previous.includes(car.name)
  );
  if (filtered.length >= 1) {
    const combined = filtered.concat(
      candidates.filter((car) => previous.includes(car.name))
    );
    return combined;
  }
  return candidates;
}

// Atualiza estado com a lista exibida.
function updateRecommendationState(list, intent) {
  conversationState.lastRecommendations = toNameList(list);
  conversationState.lastIntent = intent;
  conversationState.lastPriceBracket = list.length ? list[0].priceBracket : null;
  conversationState.mode = "recommendation";
  conversationState.listCooldown = true;
  conversationState.awaitingRecommendationConsent = false;
}

// Gera uma lista de 3 opções com justificativa em uma frase.
function buildOptionList(candidates, justificationBuilder) {
  return candidates
    .slice(0, 3)
    .map((car, index) => {
      const emojis = car.traits.map((trait) => traitEmojis[trait]).join(" ");
      const justification = justificationBuilder
        ? justificationBuilder(car)
        : `${buildExplanation(car)} ${car.description}`;
      return `${index + 1}. <strong>${car.name}</strong> ${emojis}<br/>
      Preço: <strong>${formatPrice(car.price)}</strong><br/>
      ${justification}`;
    })
    .join("<br/><br/>");
}

// Mostra exatamente 3 opções com um contexto claro.
function showThreeOptions(title, candidates, justificationBuilder, intent, enforceChange = true) {
  const varied = enforceChange ? enforceVariation(candidates) : candidates;
  const topCars = varied.slice(0, 3);
  lastTopCars = topCars;
  currentRecommendation = topCars[0];
  updateRecommendationState(topCars, intent);
  const list = buildOptionList(topCars, justificationBuilder);
  addBotMessage(`${title}<br/><br/>${list}`);
}

// Mostra a recomendação principal ao usuário (mantendo top 3 para comparações).
function showRecommendation() {
  const scoredCars = getCarScores().sort((a, b) => b.score - a.score);
  const targetBracket = pickBestBracket(scoredCars);
  if (!targetBracket) {
    addBotMessage(
      "Ainda preciso entender melhor seu orçamento para sugerir opções coerentes. Você prefere manter algo acessível, intermediário ou mais premium?"
    );
    return;
  }
  const filtered = filterByBracket(scoredCars, targetBracket);
  showThreeOptions(
    "Com base no seu perfil, aqui estão as 3 melhores opções:",
    filtered,
    null,
    "recommendation"
  );
  conversationState.mode = "recommendation";
  conversationState.listCooldown = true;
}

// Retorna uma lista transformada de acordo com a intenção do follow-up.
function getTransformedRecommendations(intent) {
  const scores = getCarScores();
  if (intent === "price") {
    return scores.sort((a, b) => a.price - b.price);
  }
  if (intent === "maintenance") {
    return scores
      .map((car) => ({
        ...car,
        score: car.traits.includes("racional") ? car.score + 2 : car.score
      }))
      .sort((a, b) => b.score - a.score);
  }
  if (intent === "comfort") {
    return scores
      .map((car) => ({
        ...car,
        score: car.traits.includes("conforto") ? car.score + 3 : car.score - 1
      }))
      .sort((a, b) => b.score - a.score);
  }
  if (intent === "technology") {
    return scores
      .map((car) => ({
        ...car,
        score: car.traits.includes("tecnologia") ? car.score + 3 : car.score - 1
      }))
      .sort((a, b) => b.score - a.score);
  }
  if (intent === "eletrico" || intent === "hibrido") {
    const filtered = scores.filter((car) => car.powertrain === intent);
    const extras = scores.filter((car) => car.powertrain !== intent);
    return filtered.concat(extras);
  }
  if (intent === "premium") {
    const filtered = scores.filter((car) => car.premium);
    const extras = scores.filter((car) => !car.premium);
    return filtered.concat(extras);
  }
  if (intent === "more-options") {
    return scores.sort((a, b) => b.score - a.score);
  }
  if (intent === "cheaper") {
    return scores.sort((a, b) => a.price - b.price);
  }
  if (intent === "pricier") {
    return scores.sort((a, b) => b.price - a.price);
  }
  return scores.sort((a, b) => b.score - a.score);
}

// Monta respostas de follow-up com mudança explícita.
function respondWithIntent(intent, title, changeNote) {
  const transformed = getTransformedRecommendations(intent);
  let targetBracket = null;

  if (intent === "cheaper") {
    if (!conversationState.lastPriceBracket) {
      addBotMessage(
        "Para reduzir a faixa de preço, preciso saber qual orçamento você considera confortável hoje. Pode me orientar?"
      );
      return;
    }
    targetBracket = conversationState.lastPriceBracket
      ? getLowerBracket(conversationState.lastPriceBracket)
      : "cheap";
  } else if (intent === "pricier" || intent === "premium") {
    if (!conversationState.lastPriceBracket) {
      targetBracket = "premium";
    }
    targetBracket = conversationState.lastPriceBracket
      ? getHigherBracket(conversationState.lastPriceBracket)
      : "premium";
  } else if (conversationState.lastPriceBracket) {
    targetBracket = conversationState.lastPriceBracket;
  } else {
    targetBracket = pickBestBracket(transformed);
  }

  if (!targetBracket) {
    addBotMessage(
      "Para atender esse ajuste, preciso confirmar um pouco melhor o seu orçamento. Você está confortável em subir ou prefere manter a faixa atual?"
    );
    return;
  }

  const filtered = filterByBracket(transformed, targetBracket);
  if (filtered.length < 3) {
    addBotMessage(
      "Não tenho três opções suficientes nessa faixa. Você aceita ampliar um pouco o orçamento ou prefere outra prioridade?"
    );
    return;
  }

  const varied = enforceVariation(filtered);
  const intro = `${title}<br/>${changeNote}`;
  showThreeOptions(intro, varied, null, intent, true);
}

// Faz a pergunta de clarificação para interesse em premium.
function askPremiumClarification() {
  conversationState.awaitingPremiumClarification = true;
  conversationState.mode = "discovery";
  addBotMessage(
    "Entendi, você está aberto a algo mais caro. Quando você fala em mais premium, está buscando mais luxo e conforto, mais status de marca ou mais performance?"
  );
}

// Aplica o ajuste premium após a clarificação do usuário.
function applyPremiumPreferences(normalized) {
  conversationState.awaitingPremiumClarification = false;
  conversationState.premiumConfirmed = true;
  userProfile.conforto += normalized.includes("conforto") ? 3 : 1;
  userProfile.status += normalized.includes("marca") || normalized.includes("status") ? 3 : 1;
  userProfile.tecnologia += normalized.includes("tecnologia") ? 2 : 1;
  if (normalized.includes("performance") || normalized.includes("esport")) {
    userProfile.esportivo += 3;
    userProfile.emocional += 1;
  }
  conversationState.pendingIntent = "premium";
  conversationState.awaitingRecommendationConsent = true;
  addBotMessage(
    "Perfeito, isso indica que você quer subir o padrão. Posso atualizar as recomendações para uma seleção premium?"
  );
}

// Pede permissão para atualizar a lista após um refinamento.
function askListRefresh(intent, reason) {
  conversationState.awaitingListRefreshConsent = true;
  conversationState.pendingIntent = intent;
  addBotMessage(
    `${reason} Posso atualizar as recomendações para refletir essa mudança?`
  );
}

// Responde com novas opções explicitamente solicitadas.
function respondWithNewOptions() {
  if (!lastTopCars.length) {
    conversationState.awaitingRecommendationConsent = true;
    addBotMessage(
      "Posso trazer opções diferentes, mas antes preciso confirmar: quer que eu já monte 3 recomendações iniciais?"
    );
    return;
  }
  const bracket = conversationState.lastPriceBracket;
  if (bracket) {
    const fresh = getFreshOptionsForBracket(bracket);
    if (fresh.length < 3) {
      addBotMessage(
        "Não tenho três opções novas nessa mesma faixa. Quer ampliar o orçamento ou manter o foco atual?"
      );
      return;
    }
    showThreeOptions(
      "Você pediu novas opções — aqui vão modelos diferentes dos anteriores:",
      fresh,
      null,
      "more-options",
      false
    );
    return;
  }
  const fresh = getFreshOptions();
  if (fresh.length < 3) {
    addBotMessage(
      "Preciso confirmar sua faixa de orçamento antes de trazer novas opções. Prefere algo mais acessível, intermediário ou premium?"
    );
    return;
  }
  showThreeOptions(
    "Você pediu novas opções — aqui vão modelos diferentes dos anteriores:",
    fresh,
    null,
    "more-options",
    false
  );
}

// Verifica se as 3 primeiras opções mudaram em relação ao estado anterior.
function hasListChanged(candidates) {
  const nextNames = candidates.slice(0, 3).map((car) => car.name);
  if (!conversationState.lastRecommendations.length) {
    return true;
  }
  return nextNames.some(
    (name) => !conversationState.lastRecommendations.includes(name)
  );
}

// Retorna 3 opções totalmente novas em relação à lista anterior.
function getFreshOptions() {
  const scores = getCarScores().sort((a, b) => b.score - a.score);
  const fresh = scores.filter(
    (car) => !conversationState.lastRecommendations.includes(car.name)
  );
  return fresh.slice(0, 3);
}

function getFreshOptionsForBracket(bracket) {
  const scores = getCarScores().sort((a, b) => b.score - a.score);
  const fresh = scores.filter(
    (car) =>
      car.priceBracket === bracket &&
      !conversationState.lastRecommendations.includes(car.name)
  );
  return fresh.slice(0, 3);
}

// Classifica o tipo de resposta desejada no follow-up.
function classifyFollowUp(normalized) {
  if (mentionsPremium(normalized)) {
    return "premium-clarify";
  }
  if (
    normalized.includes("comparar") ||
    normalized.includes("comparacao") ||
    normalized.includes("comparação") ||
    normalized.trim() === "compare"
  ) {
    return "comparison";
  }
  if (
    (normalized.includes("qual") || normalized.includes("qual deles")) &&
      (normalized.includes("preco") ||
      normalized.includes("preço") ||
      normalized.includes("manutencao"))
  ) {
    return "comparison";
  }
  if (
    normalized.trim() === "price" ||
    normalized.trim() === "maintenance" ||
    normalized.includes("preco") ||
    normalized.includes("preço") ||
    normalized.includes("manutencao")
  ) {
    return "comparison";
  }
  if (
    normalized.includes("por que") ||
    normalized.includes("porque") ||
    normalized.includes("explica") ||
    normalized.includes("explicacao") ||
    normalized.includes("explicação") ||
    normalized.includes("pontos negativos") ||
    normalized.includes("pontos fracos") ||
    normalized.includes("downsides") ||
    normalized.includes("pontos fortes") ||
    normalized.includes("vantagens")
  ) {
    return "explanation";
  }
  if (
    normalized.includes("mais opcoes") ||
    normalized.includes("mais opções") ||
    normalized.includes("outras opcoes") ||
    normalized.includes("outras opções") ||
    normalized.includes("alternativas") ||
    normalized.trim() === "more options"
  ) {
    return "new-options";
  }
  if (
    normalized.includes("mais") ||
    normalized.includes("menos") ||
    normalized.includes("prefiro") ||
    normalized.includes("prioridade") ||
    normalized.includes("importante") ||
    normalized.includes("agora")
  ) {
    return "refinement";
  }
  return "explanation";
}

// Explica a escolha atual sem gerar nova lista.
function respondWithExplanation(message) {
  if (!lastTopCars.length) {
    addBotMessage(
      "Entendi sua dúvida. Antes de falar de modelos, me conte o que você valoriza mais: conforto, economia, tecnologia ou esportividade?"
    );
    return;
  }
  const normalized = normalizeText(message);
  const wantsDownsides =
    normalized.includes("pontos negativos") ||
    normalized.includes("pontos fracos") ||
    normalized.includes("downsides") ||
    normalized.includes("desvantagem");
  const wantsUpsides =
    normalized.includes("pontos fortes") ||
    normalized.includes("vantagens");
  const wantsReason =
    normalized.includes("por que") ||
    normalized.includes("porque") ||
    normalized.includes("explica") ||
    normalized.includes("explicacao") ||
    normalized.includes("explicação");

  const focus = lastTopCars
    .map(
      (car) => {
        if (wantsDownsides) {
          return `<strong>${car.name}</strong>: o principal ponto de atenção é ${car.cons[0]}. Isso impacta a experiência se esse item for decisivo para você.`;
        }
        if (wantsUpsides) {
          return `<strong>${car.name}</strong>: o ponto forte que mais se destaca é ${car.pros[0]}. Em troca, há compromissos menores em outras áreas.`;
        }
        if (wantsReason) {
          return `<strong>${car.name}</strong>: ${buildExplanation(car)} O trade-off principal é ${car.cons[0]}, o que significa que você ganha em perfil mas abre mão desse aspecto.`;
        }
        return `<strong>${car.name}</strong>: ${buildExplanation(car)} O trade-off principal é ${car.cons[0]}.`;
      }
    )
    .join("<br/><br/>");
  addBotMessage(
    `Entendi, você quer entender melhor. Vou explicar com base nas opções atuais, destacando ganhos e trade-offs.<br/><br/>${focus}`
  );
}

// Compara carros já mostrados, sem adicionar novos modelos.
function respondWithComparison(message, normalized) {
  if (!lastTopCars.length) {
    addBotMessage(
      "Posso comparar assim que tivermos uma lista inicial. Quer que eu faça algumas perguntas rápidas para montar as opções?"
    );
    return;
  }
  const focusingPrice =
    normalized.includes("preco") ||
    normalized.includes("preço") ||
    normalized.trim() === "price";
  const focusingMaintenance =
    normalized.includes("manutencao") || normalized.trim() === "maintenance";
  const carsMentioned = findCarsInMessage(message);
  let comparisonTargets = [];
  if (carsMentioned.length >= 2) {
    comparisonTargets = carsMentioned.slice(0, 2);
  } else {
    const byIndex = pickCarsByIndex(normalized);
    if (byIndex) {
      comparisonTargets = byIndex;
    } else if (lastTopCars.length >= 2) {
      comparisonTargets = lastTopCars.slice(0, 2);
    }
  }

  if (!comparisonTargets.length) {
    comparisonTargets = lastTopCars.slice(0, 2);
  }

  const comparison = comparisonTargets
    .map(
      (car) =>
        `<strong>${car.name}</strong><br/>
        Preço: ${formatPrice(car.price)}<br/>
        Traços: ${formatTraitList(car.traits)}<br/>
        Ponto forte: ${car.pros[0]}<br/>
        Ponto de atenção: ${car.cons[0]}`
    )
    .join("<br/><br/>");

  let intro = "Comparação direta entre as opções atuais: analisei preço, traços e trade-offs para você decidir com clareza.";
  if (focusingPrice) {
    intro = "Comparação focada em preço: destaquei as diferenças de custo e o que cada modelo entrega em troca.";
  }
  if (focusingMaintenance) {
    intro = "Comparação focada em manutenção: considerei confiabilidade e custos de uso entre as opções atuais.";
  }

  addBotMessage(
    `${intro}<br/><br/>${comparison}`
  );
}

// Exibe opções alternativas para comparação.
function showAlternatives() {
  const topCars =
    lastTopCars.length > 0
      ? lastTopCars
      : getCarScores().sort((a, b) => b.score - a.score).slice(0, 3);
  showThreeOptions("Aqui vão outras 3 boas opções para você:", topCars, null, "more-options");
}

// Tenta identificar carros usando números da lista (1, 2, 3).
function pickCarsByIndex(message) {
  if (lastTopCars.length < 2) {
    return null;
  }
  const matches = message.match(/\b[1-3]\b/g);
  if (!matches || matches.length < 2) {
    return null;
  }
  const firstIndex = parseInt(matches[0], 10) - 1;
  const secondIndex = parseInt(matches[1], 10) - 1;
  const carA = lastTopCars[firstIndex];
  const carB = lastTopCars[secondIndex];
  if (carA && carB) {
    return [carA, carB];
  }
  return null;
}

// Lida com perguntas de follow-up e resolve intenções curtas imediatamente.
function handleFollowUp(message) {
  const normalized = normalizeText(message);
  const responseType = classifyFollowUp(normalized);
  const explicitRequest = explicitRecommendationRequest(normalized);

  if (
    normalized.includes("repete") ||
    normalized.includes("repetir") ||
    normalized.includes("mesmas opcoes") ||
    normalized.includes("mesmas opções") ||
    normalized.includes("mostrar novamente")
  ) {
    showThreeOptions(
      "Repetindo exatamente as mesmas opções:",
      lastTopCars.length ? lastTopCars : getTopRecommendations(),
      null,
      "repeat",
      false
    );
    return;
  }

  if (responseType === "premium-clarify") {
    askPremiumClarification();
    return;
  }

  if (wantsMoreQuestions(normalized)) {
    conversationState.mode = "question-only";
    askDiscoveryQuestions(2);
    return;
  }

  if (conversationState.mode === "question-only") {
    addBotMessage(
      "Antes de recomendar qualquer opção, quero entender melhor você."
    );
    askDiscoveryQuestions(1);
    return;
  }

  if (conversationState.mode === "discovery" && explicitRequest) {
    addBotMessage(
      "Consigo recomendar, mas primeiro preciso de mais clareza sobre suas prioridades."
    );
    askDiscoveryQuestions(1);
    return;
  }

  if (explicitRequest && responseType !== "comparison" && responseType !== "explanation") {
    respondWithIntent(
      conversationState.premiumConfirmed ? "premium" : "recommendation",
      "Você pediu novas recomendações:",
      "Atualizei a seleção com base no que você compartilhou até aqui."
    );
    return;
  }

  if (responseType === "comparison") {
    respondWithComparison(message, normalized);
    return;
  }

  if (responseType === "explanation") {
    respondWithExplanation(message);
    return;
  }

  if (responseType === "new-options") {
    respondWithNewOptions();
    return;
  }

  if (responseType === "refinement") {
    if (normalized.includes("mais barato") || normalized.includes("mais barata")) {
      if (conversationState.listCooldown && !explicitRequest) {
        askListRefresh(
          "cheaper",
          "Entendi que você quer reduzir o orçamento."
        );
        return;
      }
      respondWithIntent(
        "cheaper",
        "Priorizando uma faixa mais acessível 💰",
        "Vou descer para uma faixa de preço mais baixa."
      );
      return;
    }
    if (
      normalized.includes("mais caro") ||
      normalized.includes("mais cara") ||
      normalized.includes("mais premium")
    ) {
      askPremiumClarification();
      return;
    }
    if (conversationState.listCooldown && !explicitRequest) {
      askListRefresh(
        "recommendation",
        "Entendi sua nova prioridade e isso muda o equilíbrio das opções."
      );
      return;
    }
    let intent = "recommendation";
    let title = "Atualizando as recomendações com base no que você reforçou ✅";
    let changeNote = "Reordenei as opções priorizando o que você acabou de pedir.";

    if (normalized.includes("preco") || normalized.includes("preço")) {
      intent = "price";
      title = "Priorizando preço 💰";
      changeNote = "Reavaliei as opções com foco em custo e descartei as mais caras.";
    } else if (normalized.includes("manutencao")) {
      intent = "maintenance";
      title = "Priorizando manutenção 🔧";
      changeNote = "Reforcei os modelos mais racionais e com menor custo de uso.";
    } else if (normalized.includes("conforto")) {
      userProfile.conforto += 2;
      intent = "comfort";
      title = "Priorizando conforto 🛋️";
      changeNote = "Substituí opções mais esportivas por alternativas mais confortáveis.";
    } else if (normalized.includes("tecnologia")) {
      userProfile.tecnologia += 2;
      intent = "technology";
      title = "Priorizando tecnologia ⚡";
      changeNote = "Troquei opções menos conectadas por modelos mais tecnológicos.";
    } else if (normalized.includes("eletrico") || normalized.includes("elétrico")) {
      intent = "eletrico";
      title = "Priorizando elétricos ⚡";
      changeNote = "Reordenei para destacar opções elétricas dentro do seu perfil.";
    } else if (normalized.includes("hibrido") || normalized.includes("híbrido")) {
      intent = "hibrido";
      title = "Priorizando híbridos ⚡";
      changeNote = "Reordenei para destacar opções híbridas dentro do seu perfil.";
    }

    const transformed = getTransformedRecommendations(intent);
    const varied = enforceVariation(transformed);
    if (hasListChanged(varied)) {
      const intro = `${title}<br/>${changeNote}`;
      showThreeOptions(intro, varied, null, intent, true);
    } else {
      addBotMessage(
        `${title}. Mantive as opções atuais porque sua mudança não altera o ranking de forma significativa. Se quiser, posso detalhar os trade-offs específicos.`
      );
    }
    return;
  }

  respondWithExplanation(message);
}

// Fluxo principal quando o usuário envia uma mensagem.
function handleSend() {
  const message = inputField.value().trim();
  if (!message) {
    return;
  }

  addUserMessage(message);
  analyzeMessage(message);
  inputField.value("");

  const normalized = normalizeText(message);

  if (conversationState.awaitingPremiumClarification) {
    applyPremiumPreferences(normalized);
    return;
  }

  if (conversationState.awaitingRecommendationConsent) {
    if (isAffirmative(normalized)) {
      const intent = conversationState.pendingIntent || "recommendation";
      conversationState.pendingIntent = null;
      respondWithIntent(
        intent,
        "Ótimo, vou montar as 3 melhores opções para você:",
        "Considerei o que você priorizou para ajustar o perfil."
      );
      return;
    }
    if (isNegative(normalized)) {
      conversationState.awaitingRecommendationConsent = false;
      addBotMessage(
        "Sem problemas. Podemos continuar conversando sobre preferências até você se sentir pronto para receber recomendações."
      );
      return;
    }
  }

  if (conversationState.awaitingListRefreshConsent) {
    if (isAffirmative(normalized)) {
      const intent = conversationState.pendingIntent || "recommendation";
      conversationState.pendingIntent = null;
      conversationState.awaitingListRefreshConsent = false;
      respondWithIntent(
        intent,
        "Atualizando as recomendações com base no seu ajuste:",
        "Refiz o ranking para refletir sua nova prioridade."
      );
      return;
    }
    if (isNegative(normalized)) {
      conversationState.awaitingListRefreshConsent = false;
      addBotMessage(
        "Tudo bem. Continuo à disposição para explicar as opções atuais ou comparar detalhes específicos."
      );
      return;
    }
  }

  if (conversationState.mode === "question-only") {
    addBotMessage(
      "Perfeito, vamos aprofundar um pouco antes de qualquer sugestão."
    );
    askDiscoveryQuestions(1);
    return;
  }

  if (conversationState.mode === "discovery") {
    if (currentQuestionIndex < questions.length - 1) {
      currentQuestionIndex += 1;
      addBotMessage(questions[currentQuestionIndex]);
      return;
    }

    if (currentQuestionIndex === questions.length - 1) {
      currentQuestionIndex += 1;
      conversationState.awaitingRecommendationConsent = true;
      addBotMessage(
        "Perfeito, já entendi seu perfil. Quer que eu apresente 3 opções alinhadas ao que você descreveu?"
      );
      return;
    }
  }

  handleFollowUp(message);
}
