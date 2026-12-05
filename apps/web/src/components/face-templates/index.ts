import type { FaceTemplateId, FaceTemplateOption } from "@/types/game";
import { MasculineTemplate } from "./masculine";
import { FeminineTemplate } from "./feminine";
import { MonsterTemplate } from "./monster";
import { AlienFaceTemplate } from "./alien-face";
import { RobotFaceTemplate } from "./robot-face";

const FACE_TEMPLATES: Record<
  FaceTemplateId,
  React.FC<{ className?: string; fillColor?: string }>
> = {
  masculine: MasculineTemplate,
  feminine: FeminineTemplate,
  monster: MonsterTemplate,
  "alien-face": AlienFaceTemplate,
  "robot-face": RobotFaceTemplate,
};

/** The frame choices, in order; their names are in the dictionary (`t.faceTemplates`). */
export const FACE_TEMPLATE_OPTIONS: readonly FaceTemplateOption[] = [
  "random",
  "masculine",
  "feminine",
  "monster",
  "alien-face",
  "robot-face",
];

/** Names in the dictionary (`t.skinTones`). */
export const SKIN_TONES = [
  { id: "light", color: "#FDDCB5" },
  { id: "medium-light", color: "#E8B88A" },
  { id: "medium", color: "#C68642" },
  { id: "medium-dark", color: "#8D5524" },
  { id: "dark", color: "#5C3317" },
  { id: "green", color: "#6B8E23" },
  { id: "blue", color: "#4682B4" },
] as const;

export type SkinToneId = (typeof SKIN_TONES)[number]["id"];

export function getFaceTemplate(id: FaceTemplateId) {
  return FACE_TEMPLATES[id];
}
