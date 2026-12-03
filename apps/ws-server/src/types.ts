import type { WebSocket } from "ws";

export type Phase =
  | "lobby"
  | "theme-creation"
  | "theme-voting"
  | "drawing"
  | "drawing-voting"
  | "reveal"
  | "scoreboard"
  | "final-results"
  | "split-drawing"
  | "split-final"
  | "face-drawing"
  | "face-final"
  | "seam-drawing"
  | "seam-reveal"
  | "seam-final";

export type GameMode = "party" | "split-body" | "face-builder" | "seam";

/** The UI languages. The host's one picks the text the server writes itself (a sample theme). */
export const LOCALES = ["en", "pt-BR"] as const;
export type Locale = (typeof LOCALES)[number];

/**
 * Why the server refused something (`error` message). The client turns the
 * code (and its params) into text in the player's language; the server never
 * sends UI copy.
 */
export type ErrorCode =
  | "invalid-message"
  | "room-unavailable"
  | "only-host-can-start"
  | "needs-exactly-two"
  | "needs-at-least"
  | "only-host-can-play-again"
  | "game-not-over";

/** Why a running game ended early (`notice` message). */
export type NoticeCode = "partner-left" | "not-enough-players" | "others-left";

/** Values a code's text is filled with, e.g. the mode and the minimum player count. */
export interface MessageParams {
  mode?: GameMode;
  min?: number;
}

export const SILHOUETTE_IDS = [
  "man",
  "woman",
  "child",
  "robot",
  "alien",
  "superhero",
] as const;
export type SilhouetteId = (typeof SILHOUETTE_IDS)[number];

export interface Player {
  id: string;
  nickname: string;
  score: number;
  isHost: boolean;
  ws: WebSocket;
  /** Secret handed to this player only; lets them reclaim their slot after a dropped socket. */
  token: string;
  connected: boolean;
  /** Armed while disconnected; the player is removed for good when it fires. */
  graceTimer: ReturnType<typeof setTimeout> | null;
  /** Account behind this player, or null for a guest. Never sent to clients. */
  userId: string | null;
  avatarUrl: string | null;
}

export interface Theme {
  id: string;
  text: string;
  authorId: string;
  votes: string[];
}

export interface Pair {
  id: string;
  playerA: string;
  playerB: string;
  themeId: string;
}

export interface DrawingSubmission {
  pairId: string;
  playerId: string;
  side: "left" | "right";
  imageDataUrl: string;
}

export interface DrawingResult {
  pairId: string;
  themeText: string;
  imageLeftDataUrl: string;
  imageRightDataUrl: string;
  round: number;
  playerNames: [string, string];
  /** Avatars of the two authors, in `playerNames` order; null for guests. */
  playerAvatars: [string | null, string | null];
  votes: Record<string, { first: string; second: string; third: string }>;
  /** Latest live frame of the pair's middle strip, per member (0 = playerA, the left one). */
  stripFrames: { strip: 0; member: 0 | 1; imageDataUrl: string }[];
}

export interface SplitDrawing {
  round: number;
  topPlayerId: string;
  bottomPlayerId: string;
  topImageDataUrl: string | null;
  bottomImageDataUrl: string | null;
  silhouetteId: SilhouetteId;
}

export const FACE_TEMPLATE_IDS = [
  "masculine",
  "feminine",
  "monster",
  "alien-face",
  "robot-face",
] as const;
export type FaceTemplateId = (typeof FACE_TEMPLATE_IDS)[number];
export type FaceTemplateOption = FaceTemplateId | "random";

export const FACE_REGION_IDS = [
  "hair",
  "ears",
  "eyes",
  "nose",
  "mouth",
  "shoulders",
] as const;
export type FaceRegionId = (typeof FACE_REGION_IDS)[number];

export interface FaceDrawing {
  round: number;
  faceTemplate: FaceTemplateId;
  skinTone: string;
  assignments: { regionId: FaceRegionId; playerId: string }[];
  player1Id: string;
  player2Id: string;
  player1ImageDataUrl: string | null;
  player2ImageDataUrl: string | null;
}

/** Emenda: one group of a round. `members` run left to right. */
export interface SeamGroup {
  id: string;
  members: string[];
}

/** Emenda: one group's picture of one round. Every array is in member order. */
export interface SeamDrawing {
  groupId: string;
  round: number;
  memberIds: string[];
  memberNames: string[];
  /** Null for guests. */
  memberAvatars: (string | null)[];
  /** Each member's transparent 800×600 layer; null until it arrives (or if it never does). */
  layers: (string | null)[];
  /** Latest live frame of each strip, per member who drew on it. */
  stripFrames: { strip: number; member: number; imageDataUrl: string }[];
}

export interface Room {
  code: string;
  phase: Phase;
  round: number;
  totalRounds: number;
  gameMode: GameMode;
  turnDuration: number;
  splitDrawings: SplitDrawing[];
  faceTemplate: FaceTemplateOption;
  skinTone: string;
  faceDrawings: FaceDrawing[];
  /** Emenda: the groups of the round being played. */
  seamGroups: SeamGroup[];
  /** Emenda: one record per group per round, from round 1 on. */
  seamDrawings: SeamDrawing[];
  players: Map<string, Player>;
  themes: Theme[];
  pairs: Pair[];
  drawings: DrawingSubmission[];
  results: DrawingResult[];
  /** Party mode: results of every finished round, sent with final-results. */
  allResults: DrawingResult[];
  /** Party mode: how many rounds each player sat out (odd player counts). */
  sitOutCounts: Map<string, number>;
  phaseTimer: ReturnType<typeof setTimeout> | null;
  phaseEndsAt: number;
  /** Listed on the home page for strangers to join. Only an account can host one. */
  isPublic: boolean;
  /** Everyone who was ever in the room. Unlike `players` it never shrinks, so a drawing keeps its authors after they leave. */
  roster: Map<string, { nickname: string; userId: string | null }>;
  /** Party mode: the two player ids behind each result, by drawing key. */
  resultAuthors: Map<string, [string, string]>;
  /** Keys of the drawings that are in the gallery. */
  savedDrawings: Set<string>;
  /** Keys being written right now: not saved yet, but nobody else may start. */
  savingDrawings: Set<string>;
  /** The drawing turn's time ran out and `time-up` went out: waiting for the last drawings. */
  collecting: boolean;
  /** Live strips: the latest frame per drawing group, keyed "groupId:strip:member". Cleared every round. */
  stripFrames: Map<string, string>;
  /** Counts the games played in this room ("Play again"); a save still in flight from an older game is not announced. */
  game: number;
  /** The host's language at creation: the language of the text the server writes (the sample theme). */
  locale: Locale;
}

/** Points at one finished drawing of a room. `pairId` in party mode only. */
export interface DrawingRef {
  round: number;
  pairId?: string;
}

/** One row of the home page's list of open rooms. Sent to anyone who asks. */
export interface PublicRoom {
  code: string;
  hostName: string;
  /** Absent when the host is a guest. */
  hostAvatarUrl?: string;
  gameMode: GameMode;
  playerCount: number;
  capacity: number;
}

export type ClientMessage =
  | {
      type: "join-room";
      roomCode: string;
      nickname: string;
      /** Supabase access token of a logged-in player. */
      accessToken?: string;
    }
  | { type: "rejoin"; roomCode: string; token: string }
  | {
      type: "create-room";
      nickname: string;
      gameMode?: GameMode;
      totalRounds?: number;
      turnDuration?: number;
      faceTemplate?: FaceTemplateOption;
      skinTone?: string;
      accessToken?: string;
      /** Defaults to private. "public" is honoured only for a logged-in host. */
      visibility?: "public" | "private";
      /** The host's UI language; anything else means English. */
      locale?: Locale;
    }
  | { type: "save-drawing"; drawing: DrawingRef; imageDataUrl: string }
  | { type: "watch-rooms" }
  | { type: "unwatch-rooms" }
  /** `round` is the round the drawing belongs to; one for another round is dropped. */
  | { type: "submit-split-drawing"; imageDataUrl: string; round?: number }
  | { type: "submit-face-drawing"; imageDataUrl: string; round?: number }
  | { type: "submit-seam-drawing"; imageDataUrl: string; round?: number }
  /** A live snapshot of the sender's layer cropped to one strip; relayed to the neighbour across it. */
  | { type: "strip-frame"; round: number; strip: number; imageDataUrl: string }
  | { type: "start-game" }
  | { type: "play-again" }
  | { type: "submit-theme"; text: string }
  | { type: "vote-theme"; themeId: string }
  | { type: "submit-drawing"; imageDataUrl: string; round?: number }
  | { type: "vote-drawing"; pairId: string; rank: 1 | 2 | 3 };
