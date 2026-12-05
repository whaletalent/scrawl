import type {
  ErrorCode,
  FaceRegionId,
  FaceTemplateOption,
  GameMode,
  MessageParams,
  NoticeCode,
} from "@/types/game";
import type { SkinToneId } from "@/components/face-templates";
import type { AccountError } from "@/lib/account";
import type { RuleProblem } from "@/lib/account-rules";

/**
 * The English UI copy, and the shape every other language must match
 * (`Dictionary`). A value is a string, or a function for text with numbers or
 * names in it (plurals live inside the function). Components read it through
 * `useT()`: `t.lobby.waitingFor(2, 4)`.
 */
const modes = {
  party: {
    name: "Halfsies",
    create: "Create Halfsies",
    start: "Start Halfsies",
  },
  seam: {
    name: "Patchwork",
    create: "Create Patchwork",
    start: "Start Patchwork",
  },
  "split-body": {
    name: "Monster Mash",
    create: "Create Monster Mash",
    start: "Start Monster Mash",
  },
  "face-builder": {
    name: "Face Off",
    create: "Create Face Off",
    start: "Start Face Off",
  },
} satisfies Record<GameMode, { name: string; create: string; start: string }>;

const list = (names: string[]) =>
  new Intl.ListFormat("en", { type: "conjunction" }).format(names);

export const en = {
  meta: {
    /** Must equal the `title` in app/layout.tsx (and app/page.tsx): it is how the provider finds the <title> to translate. */
    title: "Scrawl: a drawing party game",
    homeTitle:
      "Scrawl: a drawing party game to play with friends in the browser",
  },
  language: {
    label: "Language",
  },
  common: {
    back: "Back",
    you: "You",
    partner: "Partner",
    youSuffix: "(you)",
    host: "Host",
    connecting: "Connecting...",
    loading: "Loading...",
    reconnecting: "(reconnecting...)",
    round: (round: number, total: number) => `Round ${round} of ${total}`,
    playersRange: (min: number, max: number) =>
      min === max ? `${min} players` : `${min} to ${max} players`,
    duration: (s: number) =>
      s < 60
        ? `${s} s`
        : s % 60
          ? `${Math.floor(s / 60)} min ${s % 60} s`
          : `${s / 60} min`,
    list,
  },
  modes,
  /** Why the server refused something (its `error` codes) and the page's own failures. */
  errors: {
    "invalid-message": "The server didn't understand that message.",
    "room-unavailable": "Room not found, full or already started.",
    "only-host-can-start": "Only the host can start the game.",
    "needs-exactly-two": (p: MessageParams) =>
      `${p.mode ? modes[p.mode].name : "This mode"} needs exactly 2 players.`,
    "needs-at-least": (p: MessageParams) =>
      `${p.mode ? modes[p.mode].name : "This mode"} needs at least ${p.min ?? 2} players.`,
    "only-host-can-play-again": "Only the host can start another game.",
    "game-not-over": "The game isn't over yet.",
    "session-expired":
      "You were disconnected and your spot in the room expired.",
    "session-replaced": "This room was opened in another tab.",
  } satisfies Record<
    ErrorCode | "session-expired" | "session-replaced",
    string | ((p: MessageParams) => string)
  >,
  /** Why a game ended early (the server's `notice` codes). */
  notices: {
    "partner-left": "Your partner left. The game is over.",
    "not-enough-players": (p: MessageParams) =>
      `Not enough players (at least ${p.min ?? 4}). The game is over.`,
    "others-left": "The other players left. The game is over.",
  } satisfies Record<NoticeCode, string | ((p: MessageParams) => string)>,
  game: {
    away: (names: string[]) =>
      `${list(names)} disconnected — waiting for them to reconnect...`,
    judgeTitle: "You're the judge this round",
    judgeText:
      "There's an odd number of players, so someone sits out each round. You vote on every drawing when time's up.",
  },
  lobby: {
    leave: "Leave the room",
    mode: (name: string) => `${name} mode`,
    publicRoom: "Public room",
    roomCode: "Room code",
    inviteHint:
      "Send the link or read out the code. Whoever joins shows up in the list.",
    frame: (name: string) => `Frame: ${name}`,
    copied: "Link copied",
    copyInvite: "Copy invite link",
    whoArrived: "Who's here",
    count: (n: number, max: number) => `Players (${n}/${max})`,
    needsExactlyTwo: "needs exactly 2",
    minimum: (min: number) => `at least ${min}`,
    waitingFor: (n: number, min: number) =>
      `Waiting for players (${n}/${min})...`,
    startGame: "Start game",
    waitingHost: "Waiting for the host to start...",
  },
  faceTemplates: {
    random: "Random",
    masculine: "Masculine",
    feminine: "Feminine",
    monster: "Monster",
    "alien-face": "Alien",
    "robot-face": "Robot",
  } satisfies Record<FaceTemplateOption, string>,
  skinTones: {
    light: "Light",
    "medium-light": "Medium light",
    medium: "Medium",
    "medium-dark": "Medium dark",
    dark: "Dark",
    green: "Green",
    blue: "Blue",
  } satisfies Record<SkinToneId, string>,
  faceRegions: {
    hair: "Hair",
    ears: "Ears",
    eyes: "Eyes",
    nose: "Nose",
    mouth: "Mouth",
    shoulders: "Shoulders",
  } satisfies Record<FaceRegionId, string>,
  face: {
    title: "Build the face!",
    youDraw: "You draw:",
    yourParts: "Your parts of the face",
  },
  drawing: {
    status: { drawing: "drawing", sending: "sending…", received: "received" },
    sending: "Sending your drawing…",
    timeUpSending: "Time's up! Sending your drawing…",
    timeUpWaitingFor: (names: string[]) =>
      `Time's up! Waiting for ${list(names)}'s drawing…`,
    waitingPartner: "Drawing sent! Waiting for your partner...",
    waitingOthers: "Drawing sent! Waiting for the others...",
    submit: "Send drawing",
    drawPrefix: "Draw: ",
    partyMine: "You draw your part and the seam in the middle",
    partyPartner: (name: string) =>
      `${name}: the other part and the seam in the middle`,
  },
  split: {
    title: "Finish the character!",
    top: "head and body",
    bottom: "legs and feet",
  },
  seam: {
    title: "Draw in your strip!",
    /** Where each member of a pair / trio draws, left to right. */
    place: {
      2: ["the left part", "the right part"],
      3: ["the left part", "the middle part", "the right part"],
    } as Record<2 | 3, string[]>,
    yourPart: "your part",
    youDraw: (place: string) => `You draw ${place}`,
    waitingGroups: "Drawing sent! Waiting for the other groups...",
  },
  canvas: {
    toolsLabel: "Tools",
    tools: {
      brush: "Brush",
      eraser: "Eraser",
      fill: "Fill",
      line: "Line",
      rectangle: "Rectangle",
      circle: "Circle",
    },
    undo: "Undo",
    redo: "Redo",
    clear: "Clear",
    colors: "Colors",
    color: (hex: string) => `Color ${hex}`,
    sizes: "Brush size",
    size: (px: number) => `${px}-pixel stroke`,
    partnerArea: "Partner's area",
    yourArea: "YOUR AREA",
    areaOf: (name: string | undefined) =>
      name ? `${name}'s area` : "Partner's area",
  },
  themes: {
    createTitle: "Write a theme",
    createHint: (sent: number, max: number) =>
      `The more absurd, the better. (${sent}/${max} sent)`,
    yourTheme: "Your theme",
    placeholder: 'e.g. "Shrek playing chess with Gandalf"',
    send: "Send",
    sent: "Theme sent...",
    voteTitle: "Vote for the themes",
    voteHint: (used: number, max: number) =>
      `Pick your ${max} favorites (${used}/${max} votes used)`,
    votes: (n: number, mine: boolean) =>
      `${n} ${n === 1 ? "vote" : "votes"}${mine ? ", one is yours" : ""}`,
  },
  voting: {
    title: "Vote for the best",
    hint: "Pick 1st, 2nd and 3rd place.",
    ownLeftOut: "Your pair's drawing is left out.",
    drawingAlt: (theme: string) => `Drawing: ${theme}`,
    placeFor: (theme: string) => `Place for ${theme}`,
    rank: { 1: "1st", 2: "2nd", 3: "3rd" } as Record<1 | 2 | 3, string>,
  },
  reveal: {
    title: "The reveal!",
    drawingBy: (names: string[]) => `Drawing by ${names.join(" + ")}`,
    quote: (text: string) => `“${text}”`,
    points: (n: number) => `${n} ${n === 1 ? "pt" : "pts"}`,
  },
  score: {
    title: "Scoreboard",
    after: (round: number) =>
      `After ${round} ${round === 1 ? "round" : "rounds"}.`,
    lastDouble: "The last one counts double.",
    gameOver: "Game over",
    detail: (mode: string, rounds: number, players: number) =>
      `${mode}, ${rounds} ${rounds === 1 ? "round" : "rounds"}, ${players} ${players === 1 ? "player" : "players"}`,
    finalTitle: "Final scores",
    firstPlace: "1st place",
    ordinal: (n: number) => {
      const s =
        n % 100 >= 11 && n % 100 <= 13
          ? "th"
          : (["th", "st", "nd", "rd"][n % 10] ?? "th");
      return `${n}${s}`;
    },
    masterpieces: "The masterpieces",
    allDrawings: "Every drawing of the game, round by round",
    roundN: (n: number) => `Round ${n}`,
    playAgain: "Play again",
    hostCanRestart: "The host can start another game with the same crew.",
  },
  results: {
    pairDetail: (names: string[], rounds: number) =>
      `${list(names)}, ${rounds} ${rounds === 1 ? "round" : "rounds"}`,
    someoneWhoLeft: "Someone who left",
    none: "No drawings to show.",
    notSent: "Not sent",
    topHalf: "Top half",
    bottomHalf: "Bottom half",
    legs: "legs",
    splitTitle: (n: number) =>
      `You put together ${n} ${n === 1 ? "monster" : "monsters"}`,
    splitSummary:
      "One drew the head and body, the other the legs, without seeing the other half.",
    faceTitle: (n: number) =>
      `You made ${n} ${n === 1 ? "caricature" : "caricatures"}`,
    faceSummary:
      "Each face has six parts, three each, drawn without seeing what the other one did.",
    seamPlace: {
      2: ["left", "right"],
      3: ["left", "middle", "right"],
    } as Record<2 | 3, string[]>,
    seamTitle: (n: number) =>
      `You stitched together ${n} ${n === 1 ? "drawing" : "drawings"}`,
    seamSummary:
      "Everyone drew hidden in their own strip, and only the seams with the neighbours were seen live.",
  },
  gallery: {
    saved: "Saved to the gallery",
    saving: "Saving...",
    save: "Save to gallery",
    limit: "You've already saved 10 drawings today. Try again tomorrow.",
    saveFailed: "Couldn't save it. Try again.",
  },
  share: {
    playAt: "Play at scrawl.gg",
    downloadCard: "Download card",
    downloadDrawing: "Download drawing",
  },
  nickname: {
    label: "Nickname",
    placeholder: "Your nickname",
    "too-short": "Your nickname needs at least 2 characters",
    "too-long": "Your nickname can have at most 16 characters",
  },
  room: {
    create: "Create a room",
    joinRoom: "Join room",
    join: "Join",
    madePrivate:
      "We couldn't confirm your account just now, so the room is private. Invite people with the link.",
  },
  /** The modes' one-line descriptions in the room options (lobby / home). */
  modePicker: {
    party: "Everyone writes a theme and pairs draw it half and half.",
    "split-body": "One draws the head and body, the other draws the legs.",
    "face-builder": "The six parts of a face, three each.",
    seam: "Everyone draws hidden in their own strip. On the seam with your neighbour you see each other live. At the end the whole drawing shows up.",
  } satisfies Record<GameMode, string>,
  options: {
    mode: "Mode",
    rounds: "Rounds",
    turnTime: "Time per turn",
    frame: "Frame",
    skinTone: "Skin tone",
  },
  play: {
    label: "Play",
    create: "Create room",
    join: "Join a room",
    codePlaceholder: "Room code (e.g. ABC12)",
    badCode: "Enter a valid room code",
  },
  home: {
    greeting: (name: string) => `Ready to draw, ${name}?`,
    createHint: "You pick the mode and send the link to the crew.",
    joinWithCode: "Join with a code",
    joinHint:
      "It's 5 characters, like 4ANNZ. Whoever made the room has the code.",
    todaysGame: "What are we playing today?",
    whoCanJoin: "Who can join",
    visibility: {
      private: {
        label: "Private",
        hint: "Only people with the link or the code can join.",
      },
      public: {
        label: "Public",
        hint: "Shows up in the list of open rooms for anyone to join.",
      },
    },
  },
  rooms: {
    title: "Open rooms",
    waiting: (n: number) =>
      n === 0
        ? "none waiting for players"
        : `${n} ${n === 1 ? "room" : "rooms"} waiting for players`,
    waking: "Waking up the server…",
    none: "No open rooms right now. Create a public room and call the crew.",
    roomOf: (name: string) => `${name}'s room`,
    capacity: (n: number, max: number) => `${n} of ${max}`,
    joinRoomOf: (name: string) => `Join ${name}'s room`,
  },
  account: {
    avatarOf: (name: string) => `${name}'s avatar`,
    signOut: "Sign out",
    playWithout: "Play without an account",
    signIn: "Sign in",
    signUp: "Create account",
    signInTitle: "Good to see you again",
    signUpTitle: "Your account in 3 steps",
    /** What creating an account takes; the last two happen on /welcome/. */
    signUpSteps: [
      "E-mail and password, or your Google account",
      "Pick the username that shows up in rooms and on drawings.",
      "Draw your avatar, with the same tools as the game.",
    ],
    signInText:
      "With an account you can open public rooms and keep drawings in the gallery, with your name and your avatar.",
    signInGoogle: "Sign in with Google",
    signUpGoogle: "Sign up with Google",
    orEmail: "or with e-mail",
    email: "E-mail",
    emailNote: "Only you see it. Other players see your username.",
    password: "Password",
    passwordNote: (min: number) =>
      `At least ${min} characters. Keep your password safe: there's no way to recover it yet.`,
    repeatPassword: "Repeat the password",
    face: "Face",
    avatarFailed: "Couldn't save the avatar. Try again.",
    errors: {
      "email-taken": "That e-mail already has an account",
      "username-taken": "That username is taken",
      "invalid-credentials": "Wrong e-mail or password",
      "weak-password": "The password needs at least 8 characters",
      network: "Couldn't reach the server. Try again.",
      unknown: "Something went wrong. Try again.",
      "username-short": "The username needs at least 3 characters",
      "username-long": "The username can have at most 16 characters",
      "username-chars": "Use only letters without accents, numbers, _ and .",
      "password-short": "The password needs at least 8 characters",
      "password-mismatch": "The passwords don't match",
      "email-invalid": "Enter a valid e-mail",
    } satisfies Record<AccountError | RuleProblem, string>,
  },
  welcome: {
    usernameTitle: "Pick your username",
    avatarTitle: "Draw your avatar",
    usernameText:
      "It's the name other players will see in rooms and on gallery drawings. You can't change it later.",
    continue: "Continue",
    avatarText: (name: string) =>
      `This will be your picture, ${name}. Draw over the face however you like.`,
    changeUsername: "Change username",
    usernameLabel: "Username",
  },
  profile: {
    title: "Your profile",
    changePassword: "Change password",
    newPassword: "New password",
    repeatNewPassword: "Repeat the new password",
    passwordChanged: "Password changed",
    emailOnlyYou: (email: string) => `${email} (only you see it)`,
    redrawAvatar: "Redraw avatar",
    saveAvatar: "Save avatar",
  },
  galleryPage: {
    title: "Gallery",
    intro:
      "The drawings players saved at the end of their games, newest first.",
    empty:
      "Nobody has saved a drawing yet. Play a game and save the first one.",
    loadFailed: "Couldn't load the gallery right now.",
    retry: "Try again",
    more: "Load more",
    close: "Close",
    latest: "Latest drawings",
    latestEmpty: "Drawings people save will show up here.",
    inMode: (mode: string) => `, in ${mode}`,
    open: "Open the gallery",
    yours: "Your drawings in the gallery",
    yoursEmpty: "You don't have any drawings in the gallery yet.",
    removeFailed: "Couldn't remove it. Try again.",
    confirmRemove: "It leaves the gallery for everyone. Remove it?",
    yesRemove: "Yes, remove",
    cancel: "Cancel",
    remove: "Remove from gallery",
  },
  landing: {
    skip: "Skip to content",
    navLabel: "Main",
    modesLink: "Modes",
    roundLink: "A round",
    galleryLink: "Gallery",
    gameColumn: "Game",
    signIn: "Sign in / Sign up",
    createRoom: "Create room",
    rocketAlt: "Five colourful little robots riding a rocket-shaped pencil",
    heroTitle: "Scrawl, the drawing party game",
    heroLead:
      "Create a room, send the link and draw in pairs, each on one half of the paper. 2 to 10 players.",
    seeModes: "See the modes",
    modesTitle: "The game modes",
    modes: {
      party: {
        players: "4 to 10 players",
        text: "Everyone writes a theme, pairs are drawn every round and the room votes on the drawings.",
        note: "An orange cat drawn in Halfsies, on a sticky note",
        thumbAlt: "A pair's drawing in Halfsies",
      },
      "face-builder": {
        players: "2 players",
        text: "The six parts of a face are dealt out, three each: hair, eyes, nose, mouth, ears and shoulders.",
        note: "A face put together by two players in Face Off, on a sticky note",
        thumbAlt: "A face drawn by two players in Face Off",
      },
      "split-body": {
        players: "2 players",
        text: "One draws the head and body, the other the legs, over the same silhouette. Then you swap.",
        note: "A pirate drawn by four hands in Monster Mash, on a sticky note",
        thumbAlt: "A character drawn by two players in Monster Mash",
      },
    },
    roundTitle: (mode: string) => `A round of ${mode}`,
    roundLead:
      "Four phases, all against the clock. With an odd number of players, one sits out as the judge.",
    round: [
      {
        name: "Theme",
        text: "Every player writes a theme and the pairs are drawn.",
      },
      {
        name: "Drawing",
        text: "Each pair splits the paper, one side per player.",
      },
      { name: "Vote", text: "The room sees the drawings and picks the best." },
      {
        name: "Scores",
        text: "Points add up every round. The last round counts double.",
      },
    ],
    legendTitle: "Your terrible art becomes legend",
    legendText:
      "On the final screen, the drawings of every round come back at once, each with the names of the pair who made it.",
    /** The carousel's cards, in order (see LEGENDS in landing.tsx). */
    legends: [
      "Round 1: “astronaut cat”, by Caio and Bia",
      "Monster Mash: “pirate with chicken legs”, by Bia and Léo",
      "Round 2: “pizza with legs”, by Ana and Duda",
      "Face Off: “guy with a clown nose”, by Bia and Léo",
      "Round 3: “dinosaur on roller skates”, by Léo and Rafa",
      "Monster Mash: “robot with a mermaid tail”, by Bia and Léo",
      "Round 1: “octopus waiter”, by Bia and Rafa",
      "Face Off: “one-eyed monster”, by Bia and Léo",
      "Round 2: “shark on a bike”, by Caio and Duda",
      "Monster Mash: “bear in a sweater with a rocket”, by Bia and Léo",
      "Round 3: “cactus hairdresser”, by Léo and Ana",
      "Face Off: “diva with big hair”, by Bia and Léo",
    ],
    carousel: {
      region: "Drawings from games",
      close: "Close",
      of: "of",
      opened: "open",
      image: "Drawing",
    },
    galleryTitle: "Drawing gallery",
    galleryWithAccounts:
      "At the end of a game, players with an account save the drawing to the public gallery. Both authors sign it.",
    galleryWithout:
      "Characters, faces and themes drawn in pairs, just as they came out of the games.",
    seeGallery: "See the gallery",
    playTitle: "Create a room or join one",
    playText: "Pick a nickname and the mode. The room's address is the invite.",
    facts: (partyMode: string): [string, string][] => [
      ["Invite", "The room's link, or its 5-character code."],
      ["Dropped connection", "Your spot is kept for 20 seconds."],
      ["Phone", "The paper takes your finger as well as a mouse."],
      ["Minimum", `${partyMode} only starts with 4 players in the room.`],
    ],
    lobbyAlt:
      "Waiting room: the room code, the invite link, the six players and the start button",
    closeTitle: "Get the crew drawing",
    closeText: "Free, nothing to install. The room opens in seconds.",
    footerLede: "A drawing party game to play with friends in the browser.",
  },
};

export type Dictionary = typeof en;
