import type { Dictionary } from "./en";
import type { GameMode } from "@/types/game";

/** The Brazilian Portuguese UI copy. Typed by the English one: same keys, same function signatures. */
const modes: Dictionary["modes"] = {
  party: {
    name: "Racha-tema",
    create: "Criar Racha-tema",
    start: "Começar Racha-tema",
  },
  seam: { name: "Emenda", create: "Criar Emenda", start: "Começar Emenda" },
  "split-body": {
    name: "Monstrinho",
    create: "Criar Monstrinho",
    start: "Começar Monstrinho",
  },
  "face-builder": {
    name: "Caricatura a dois",
    create: "Criar Caricatura a dois",
    start: "Começar Caricatura a dois",
  },
};

const list = (names: string[]) =>
  new Intl.ListFormat("pt-BR", { type: "conjunction" }).format(names);

const modeName = (mode: GameMode | undefined) =>
  mode ? `O modo ${modes[mode].name}` : "Este modo";

export const ptBR: Dictionary = {
  meta: {
    title: "Scrawl: party game de desenho",
    homeTitle:
      "Scrawl: party game de desenho para jogar com amigos no navegador",
  },
  language: {
    label: "Idioma",
  },
  common: {
    back: "Voltar",
    you: "Você",
    partner: "Parceiro",
    youSuffix: "(você)",
    host: "Host",
    connecting: "Conectando...",
    loading: "Carregando...",
    reconnecting: "(reconectando...)",
    round: (round, total) => `Rodada ${round} de ${total}`,
    playersRange: (min, max) =>
      min === max ? `${min} jogadores` : `De ${min} a ${max} jogadores`,
    duration: (s) =>
      s < 60
        ? `${s} s`
        : s % 60
          ? `${Math.floor(s / 60)} min ${s % 60} s`
          : `${s / 60} min`,
    list,
  },
  modes,
  errors: {
    "invalid-message": "Mensagem inválida",
    "room-unavailable": "Sala não encontrada, cheia ou já iniciada",
    "only-host-can-start": "Só o host pode iniciar o jogo",
    "needs-exactly-two": (p) =>
      `${modeName(p.mode)} precisa de exatamente 2 jogadores`,
    "needs-at-least": (p) =>
      p.mode === "party"
        ? `São necessários pelo menos ${p.min ?? 4} jogadores para começar`
        : `${modeName(p.mode)} precisa de pelo menos ${p.min ?? 2} jogadores`,
    "only-host-can-play-again": "Só o host pode começar outra partida",
    "game-not-over": "A partida ainda não terminou",
    "session-expired": "Você foi desconectado e sua vaga na sala expirou.",
    "session-replaced": "Esta sala foi aberta em outra aba.",
  },
  notices: {
    "partner-left": "Seu parceiro saiu. O jogo foi encerrado.",
    "not-enough-players": (p) =>
      `Jogadores insuficientes (mínimo ${p.min ?? 4}). O jogo foi encerrado.`,
    "others-left": "Os outros jogadores saíram. O jogo foi encerrado.",
  },
  game: {
    away: (names) =>
      `${list(names)} ${names.length === 1 ? "desconectou" : "desconectaram"} — aguardando reconexão...`,
    judgeTitle: "Você é o jurado desta rodada",
    judgeText:
      "O número de jogadores é ímpar, então alguém fica de fora a cada rodada. Você vota em todos os desenhos quando o tempo acabar.",
  },
  lobby: {
    leave: "Sair da sala",
    mode: (name) => `Modo ${name}`,
    publicRoom: "Sala pública",
    roomCode: "Código da sala",
    inviteHint: "Mande o link ou dite o código. Quem entrar aparece na lista.",
    frame: (name) => `Moldura: ${name}`,
    copied: "Link copiado",
    copyInvite: "Copiar link de convite",
    whoArrived: "Quem já chegou",
    count: (n, max) => `Jogadores (${n}/${max})`,
    needsExactlyTwo: "precisa de exatamente 2",
    minimum: (min) => `mínimo de ${min}`,
    waitingFor: (n, min) => `Esperando jogadores (${n}/${min})...`,
    startGame: "Começar jogo",
    waitingHost: "Esperando o host começar...",
  },
  faceTemplates: {
    random: "Aleatório",
    masculine: "Masculino",
    feminine: "Feminino",
    monster: "Monstro",
    "alien-face": "Alien",
    "robot-face": "Robô",
  },
  skinTones: {
    light: "Claro",
    "medium-light": "Médio claro",
    medium: "Médio",
    "medium-dark": "Médio escuro",
    dark: "Escuro",
    green: "Verde",
    blue: "Azul",
  },
  faceRegions: {
    hair: "Cabelo",
    ears: "Orelhas",
    eyes: "Olhos",
    nose: "Nariz",
    mouth: "Boca",
    shoulders: "Ombros",
  },
  face: {
    title: "Monte o rosto!",
    youDraw: "Você desenha:",
    yourParts: "Suas partes do rosto",
  },
  drawing: {
    status: {
      drawing: "desenhando",
      sending: "enviando…",
      received: "recebido",
    },
    sending: "Enviando seu desenho…",
    timeUpSending: "Tempo esgotado! Enviando seu desenho…",
    timeUpWaitingFor: (names) =>
      `Tempo esgotado! Esperando o desenho de ${list(names)}…`,
    waitingPartner: "Desenho enviado! Esperando parceiro...",
    waitingOthers: "Desenho enviado! Esperando os outros...",
    submit: "Enviar desenho",
    drawPrefix: "Desenhe: ",
    partyMine: "Você desenha sua parte e a emenda no meio",
    partyPartner: (name) => `${name}: a outra parte e a emenda no meio`,
  },
  split: {
    title: "Complete o personagem!",
    top: "cabeça e tronco",
    bottom: "pernas e pés",
  },
  seam: {
    title: "Desenhe na sua faixa!",
    place: {
      2: ["a parte da esquerda", "a parte da direita"],
      3: ["a parte da esquerda", "a parte do meio", "a parte da direita"],
    },
    yourPart: "a sua parte",
    youDraw: (place) => `Você desenha ${place}`,
    waitingGroups: "Desenho enviado! Esperando os outros grupos...",
  },
  canvas: {
    toolsLabel: "Ferramentas",
    tools: {
      brush: "Pincel",
      eraser: "Borracha",
      fill: "Balde",
      line: "Linha",
      rectangle: "Retângulo",
      circle: "Círculo",
    },
    undo: "Desfazer",
    redo: "Refazer",
    clear: "Limpar",
    colors: "Cores",
    color: (hex) => `Cor ${hex}`,
    sizes: "Espessura do traço",
    size: (px) => `Traço de ${px} pixels`,
    partnerArea: "Área do parceiro",
    yourArea: "SUA ÁREA",
    areaOf: (name) => `Área de ${name ?? "parceiro"}`,
  },
  themes: {
    createTitle: "Crie um tema",
    createHint: (sent, max) =>
      `Quanto mais absurdo, melhor. (${sent}/${max} enviados)`,
    yourTheme: "Seu tema",
    placeholder: 'ex.: "Shrek jogando xadrez com o Gandalf"',
    send: "Enviar",
    sent: "Tema enviado...",
    voteTitle: "Vote nos temas",
    voteHint: (used, max) =>
      `Escolha seus ${max} favoritos (${used}/${max} votos usados)`,
    votes: (n, mine) =>
      `${n} ${n === 1 ? "voto" : "votos"}${mine ? ", um é seu" : ""}`,
  },
  voting: {
    title: "Vote nos melhores",
    hint: "Escolha o 1º, 2º e 3º lugar.",
    ownLeftOut: "O desenho da sua dupla fica de fora.",
    drawingAlt: (theme) => `Desenho: ${theme}`,
    placeFor: (theme) => `Lugar para ${theme}`,
    rank: { 1: "1º", 2: "2º", 3: "3º" },
  },
  reveal: {
    title: "Revelação!",
    drawingBy: (names) => `Desenho de ${names.join(" + ")}`,
    quote: (text) => `"${text}"`,
    points: (n) => `${n} pts`,
  },
  score: {
    title: "Placar",
    after: (round) =>
      `Depois de ${round} ${round === 1 ? "rodada" : "rodadas"}.`,
    lastDouble: "A última vale em dobro.",
    gameOver: "Fim de jogo",
    detail: (mode, rounds, players) =>
      `${mode}, ${rounds} ${rounds === 1 ? "rodada" : "rodadas"}, ${players} ${players === 1 ? "jogador" : "jogadores"}`,
    finalTitle: "Placar final",
    firstPlace: "1º lugar",
    ordinal: (n) => `${n}º`,
    masterpieces: "As obras-primas",
    allDrawings: "Todos os desenhos da partida, rodada por rodada",
    roundN: (n) => `Rodada ${n}`,
    playAgain: "Jogar de novo",
    hostCanRestart: "O host pode começar outra partida com a mesma turma.",
  },
  results: {
    pairDetail: (names, rounds) =>
      `${list(names)}, ${rounds} ${rounds === 1 ? "rodada" : "rodadas"}`,
    someoneWhoLeft: "Quem saiu",
    none: "Nenhum desenho para mostrar.",
    notSent: "Não enviado",
    topHalf: "Metade de cima",
    bottomHalf: "Metade de baixo",
    legs: "pernas",
    splitTitle: (n) =>
      `Vocês montaram ${n} ${n === 1 ? "monstrinho" : "monstrinhos"}`,
    splitSummary:
      "Um fez a cabeça e o tronco, o outro as pernas, sem ver a outra metade.",
    faceTitle: (n) =>
      `Vocês montaram ${n} ${n === 1 ? "caricatura" : "caricaturas"}`,
    faceSummary:
      "Cada rosto tem seis partes, três para cada um, sem ver o que o outro desenhou.",
    seamPlace: {
      2: ["esquerda", "direita"],
      3: ["esquerda", "meio", "direita"],
    },
    seamTitle: (n) =>
      `Vocês emendaram ${n} ${n === 1 ? "desenho" : "desenhos"}`,
    seamSummary:
      "Cada um desenhou escondido na sua faixa, e só as emendas com o vizinho eram vistas ao vivo.",
  },
  gallery: {
    saved: "Salvo na galeria",
    saving: "Salvando...",
    save: "Salvar na galeria",
    limit: "Você já salvou 10 desenhos hoje. Tente amanhã.",
    saveFailed: "Não deu para salvar. Tente de novo.",
  },
  share: {
    playAt: "Jogue em scrawl.gg",
    downloadCard: "Baixar card",
    downloadDrawing: "Baixar desenho",
  },
  nickname: {
    label: "Apelido",
    placeholder: "Seu apelido",
    "too-short": "O apelido precisa ter pelo menos 2 caracteres",
    "too-long": "O apelido pode ter no máximo 16 caracteres",
  },
  room: {
    create: "Criar sala",
    joinRoom: "Entrar na sala",
    join: "Entrar",
    madePrivate:
      "Não deu para confirmar sua conta agora, então a sala ficou privada. Convide pelo link.",
  },
  modePicker: {
    party: "Cada um escreve um tema e as duplas desenham meio a meio.",
    "split-body": "Um faz a cabeça e o tronco, o outro faz as pernas.",
    "face-builder": "As seis partes de um rosto, três para cada um.",
    seam: "Cada um desenha escondido na sua faixa. Na emenda com o vizinho, vocês se veem ao vivo. No fim, o desenho aparece inteiro.",
  },
  options: {
    mode: "Modo",
    rounds: "Rodadas",
    turnTime: "Tempo por turno",
    frame: "Moldura",
    skinTone: "Tom de pele",
  },
  play: {
    label: "Jogar",
    create: "Criar sala",
    join: "Entrar em sala",
    codePlaceholder: "Código da sala (ex.: ABC12)",
    badCode: "Digite um código de sala válido",
  },
  home: {
    greeting: (name) => `Bora desenhar, ${name}?`,
    createHint: "Você escolhe o modo e manda o link para a turma.",
    joinWithCode: "Entrar com código",
    joinHint: "São 5 letras, como 4ANNZ. Quem criou a sala tem o código.",
    todaysGame: "Qual é o jogo de hoje?",
    whoCanJoin: "Quem pode entrar",
    visibility: {
      private: {
        label: "Privada",
        hint: "Só entra quem tiver o link ou o código.",
      },
      public: {
        label: "Pública",
        hint: "Aparece na lista de salas abertas para qualquer pessoa entrar.",
      },
    },
  },
  rooms: {
    title: "Salas abertas",
    waiting: (n) =>
      n === 0
        ? "nenhuma esperando jogadores"
        : `${n} ${n === 1 ? "sala" : "salas"} esperando jogadores`,
    waking: "Acordando o servidor…",
    none: "Nenhuma sala aberta agora. Crie uma sala pública e chame a galera.",
    roomOf: (name) => `Sala de ${name}`,
    capacity: (n, max) => `${n} de ${max}`,
    joinRoomOf: (name) => `Entrar na sala de ${name}`,
  },
  account: {
    avatarOf: (name) => `Avatar de ${name}`,
    signOut: "Sair",
    playWithout: "Jogar sem conta",
    signIn: "Entrar",
    signUp: "Criar conta",
    signInTitle: "Que bom te ver de novo",
    signUpTitle: "Sua conta em 3 passos",
    signUpSteps: [
      "E-mail e senha, ou a conta do Google",
      "Escolha o username que aparece nas salas e nos desenhos.",
      "Desenhe o seu avatar, com as mesmas ferramentas do jogo.",
    ],
    signInText:
      "Com a conta você abre salas públicas e guarda os desenhos na galeria, com o seu nome e o seu avatar.",
    signInGoogle: "Entrar com Google",
    signUpGoogle: "Criar conta com Google",
    orEmail: "ou com e-mail",
    email: "E-mail",
    emailNote: "Só você vê. Os outros jogadores veem o username.",
    password: "Senha",
    passwordNote: (min) =>
      `Pelo menos ${min} caracteres. Guarde sua senha: ainda não há como recuperá-la.`,
    repeatPassword: "Repita a senha",
    face: "Rosto",
    avatarFailed: "Não deu para salvar o avatar. Tente de novo.",
    errors: {
      "email-taken": "Esse e-mail já tem conta",
      "username-taken": "Esse username já existe",
      "invalid-credentials": "E-mail ou senha incorretos",
      "weak-password": "A senha precisa ter pelo menos 8 caracteres",
      network: "Não deu para falar com o servidor. Tente de novo.",
      unknown: "Algo deu errado. Tente de novo.",
      "username-short": "O username precisa ter pelo menos 3 caracteres",
      "username-long": "O username pode ter no máximo 16 caracteres",
      "username-chars": "Use só letras sem acento, números, _ e .",
      "password-short": "A senha precisa ter pelo menos 8 caracteres",
      "password-mismatch": "As senhas não são iguais",
      "email-invalid": "Digite um e-mail válido",
    },
  },
  welcome: {
    usernameTitle: "Escolha seu username",
    avatarTitle: "Desenhe seu avatar",
    usernameText:
      "É o nome que os outros jogadores vão ver nas salas e nos desenhos da galeria. Não dá para trocar depois.",
    continue: "Continuar",
    avatarText: (name) =>
      `Vai ser a sua foto, ${name}. Desenhe por cima do rosto como quiser.`,
    changeUsername: "Trocar username",
    usernameLabel: "Username",
  },
  profile: {
    title: "Seu perfil",
    changePassword: "Trocar senha",
    newPassword: "Nova senha",
    repeatNewPassword: "Repita a nova senha",
    passwordChanged: "Senha trocada",
    emailOnlyYou: (email) => `${email} (só você vê)`,
    redrawAvatar: "Redesenhar avatar",
    saveAvatar: "Salvar avatar",
  },
  galleryPage: {
    title: "Galeria",
    intro:
      "Os desenhos que os jogadores salvaram no fim das partidas, do mais novo para o mais antigo.",
    empty:
      "Ninguém salvou um desenho ainda. Jogue uma partida e salve o primeiro.",
    loadFailed: "Não deu para carregar a galeria agora.",
    retry: "Tentar de novo",
    more: "Carregar mais",
    close: "Fechar",
    latest: "Últimos desenhos",
    latestEmpty: "Os desenhos salvos pela galera vão aparecer aqui.",
    inMode: (mode) => `, no ${mode}`,
    open: "Abrir a galeria",
    yours: "Seus desenhos na galeria",
    yoursEmpty: "Você ainda não tem desenhos na galeria.",
    removeFailed: "Não deu para remover. Tente de novo.",
    confirmRemove: "Sai da galeria para todo mundo. Remover?",
    yesRemove: "Sim, remover",
    cancel: "Cancelar",
    remove: "Remover da galeria",
  },
  landing: {
    skip: "Pular para o conteúdo",
    navLabel: "Principal",
    modesLink: "Modos",
    roundLink: "Rodada",
    galleryLink: "Galeria",
    gameColumn: "Jogo",
    signIn: "Entrar / Criar conta",
    createRoom: "Criar sala",
    rocketAlt:
      "Cinco robozinhos coloridos montados num lápis em forma de foguete",
    heroTitle: "Scrawl, party game de desenho",
    heroLead:
      "Crie uma sala, mande o link e desenhe em dupla, cada um numa metade do papel. De 2 a 10 jogadores.",
    seeModes: "Ver os modos",
    modesTitle: "Os modos de jogo",
    modes: {
      party: {
        players: "De 4 a 10 jogadores",
        text: "Cada um escreve um tema, as duplas são sorteadas a cada rodada e a sala vota nos desenhos.",
        note: "Um gato laranja desenhado no modo Racha-tema, num papel de recado",
        thumbAlt: "Desenho de uma dupla no modo Racha-tema",
      },
      "face-builder": {
        players: "2 jogadores",
        text: "As seis partes de um rosto são sorteadas, três para cada um: cabelo, olhos, nariz, boca, orelhas e ombros.",
        note: "Um rosto montado por dois jogadores no modo Caricatura a dois, num papel de recado",
        thumbAlt:
          "Rosto desenhado por dois jogadores no modo Caricatura a dois",
      },
      "split-body": {
        players: "2 jogadores",
        text: "Um desenha a cabeça e o tronco, o outro as pernas, por cima da mesma silhueta. Depois vocês trocam.",
        note: "Um pirata desenhado a quatro mãos no modo Monstrinho, num papel de recado",
        thumbAlt: "Personagem desenhado por dois jogadores no modo Monstrinho",
      },
    },
    roundTitle: (mode) => `Uma rodada de ${mode}`,
    roundLead:
      "Quatro fases, todas com relógio. Com número ímpar de jogadores, um fica de jurado.",
    round: [
      {
        name: "Tema",
        text: "Cada jogador escreve um tema e as duplas são sorteadas.",
      },
      {
        name: "Desenho",
        text: "As duplas dividem o papel, um lado para cada jogador.",
      },
      { name: "Voto", text: "A sala vê os desenhos e escolhe os melhores." },
      {
        name: "Placar",
        text: "Os pontos somam a cada rodada. A última rodada vale em dobro.",
      },
    ],
    legendTitle: "Sua arte horrível vira lenda",
    legendText:
      "Na tela final, os desenhos de todas as rodadas voltam de uma vez, cada um com o nome da dupla que fez.",
    legends: [
      "Rodada 1: “gato astronauta”, de Caio e Bia",
      "Monstrinho: “pirata com pernas de galinha”, de Bia e Léo",
      "Rodada 2: “pizza com pernas”, de Ana e Duda",
      "Caricatura a dois: “sujeito de nariz de palhaço”, de Bia e Léo",
      "Rodada 3: “dinossauro de patins”, de Léo e Rafa",
      "Monstrinho: “robô com cauda de sereia”, de Bia e Léo",
      "Rodada 1: “polvo garçom”, de Bia e Rafa",
      "Caricatura a dois: “monstro de um olho só”, de Bia e Léo",
      "Rodada 2: “tubarão de bicicleta”, de Caio e Duda",
      "Monstrinho: “urso de suéter com foguete”, de Bia e Léo",
      "Rodada 3: “cacto cabeleireiro”, de Léo e Ana",
      "Caricatura a dois: “diva de cabelão”, de Bia e Léo",
    ],
    carousel: {
      region: "Desenhos de partidas",
      close: "Fechar",
      of: "de",
      opened: "aberto",
      image: "Desenho",
    },
    galleryTitle: "Galeria de desenhos",
    galleryWithAccounts:
      "No fim da partida, quem tem conta salva o desenho na galeria pública. Os dois autores assinam.",
    galleryWithout:
      "Personagens, rostos e temas desenhados em dupla, do jeito que saíram das partidas.",
    seeGallery: "Ver a galeria",
    playTitle: "Crie uma sala ou entre em uma",
    playText: "Escolha um apelido e o modo. O endereço da sala já é o convite.",
    facts: (partyMode) => [
      ["Convite", "O link da sala, ou o código de 5 letras."],
      ["Queda de conexão", "A vaga fica guardada por 20 segundos."],
      ["Celular", "O papel aceita o dedo, além do mouse."],
      ["Limite", `${partyMode} só começa com 4 jogadores na sala.`],
    ],
    lobbyAlt:
      "Sala de espera: o código da sala, o link de convite, os seis jogadores e o botão de começar",
    closeTitle: "Chame a turma para desenhar",
    closeText: "De graça, sem instalar nada. A sala abre em segundos.",
    footerLede: "Party game de desenho para jogar com amigos no navegador.",
  },
};
