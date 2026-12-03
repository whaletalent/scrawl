"use client";
import type { FaceTemplateOption, GameMode } from "@/types/game";
import { FACE_TEMPLATE_OPTIONS, SKIN_TONES } from "@/components/face-templates";
import { art, type ArtName } from "@/components/brand/art";
import { useT } from "@/i18n/provider";

interface ModeSelectorProps {
  gameMode: GameMode;
  totalRounds: number;
  turnDuration: number;
  faceTemplate: FaceTemplateOption;
  skinTone: string;
  onModeChange: (mode: GameMode) => void;
  onRoundsChange: (rounds: number) => void;
  onDurationChange: (seconds: number) => void;
  onFaceTemplateChange: (template: FaceTemplateOption) => void;
  onSkinToneChange: (tone: string) => void;
}

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120, 180];

/** The modes in the picker; their names and descriptions are in the dictionary. */
export const MODE_INFO: {
  id: GameMode;
  min: number;
  max: number;
  toy: ArtName;
}[] = [
  { id: "party", min: 4, max: 10, toy: "mode-party" },
  { id: "split-body", min: 2, max: 2, toy: "mode-split-body" },
  { id: "face-builder", min: 2, max: 2, toy: "mode-face-builder" },
  { id: "seam", min: 2, max: 10, toy: "mode-seam" },
];

const count = (m: { min: number; max: number }) =>
  m.min === m.max ? `${m.min}` : `${m.min}-${m.max}`;

const LABEL = "font-display font-bold text-lg";
const CHIP = "min-h-11 px-3.5 border-[3px] border-ink font-display font-bold";

export function ModeSelector({
  gameMode,
  totalRounds,
  turnDuration,
  faceTemplate,
  skinTone,
  onModeChange,
  onRoundsChange,
  onDurationChange,
  onFaceTemplateChange,
  onSkinToneChange,
}: ModeSelectorProps) {
  const t = useT();
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-5">
        {MODE_INFO.map((m) => {
          const on = gameMode === m.id;
          const name = t.modes[m.id].name;
          const text = t.modePicker[m.id];
          return (
            <button
              key={m.id}
              onClick={() => onModeChange(m.id)}
              aria-pressed={on}
              aria-label={`${name} (${count(m)}): ${text}`}
              className={`press text-left flex sm:flex-col items-start gap-x-4 gap-y-2 p-4 sm:p-5 ${
                on ? "bg-brand text-white" : "bg-paper text-ink"
              }`}
            >
              <img
                src={art(m.toy)}
                alt=""
                className="flex-none w-16 h-16 sm:w-24 sm:h-24 object-contain"
              />
              <span className="flex flex-col gap-1.5 sm:gap-2">
                <span className="font-display font-extrabold text-2xl sm:text-3xl leading-none">
                  {name}
                </span>
                <span className="font-semibold">
                  {t.common.playersRange(m.min, m.max)}
                </span>
                <span className="leading-snug">{text}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-x-8 gap-y-6">
        {gameMode !== "party" && (
          <div className="flex flex-col gap-2.5">
            <span className={LABEL}>{t.options.rounds}</span>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => onRoundsChange(n)}
                  aria-pressed={totalRounds === n}
                  className={`w-12 h-12 border-[3px] border-ink font-display font-extrabold text-xl ${
                    totalRounds === n ? "bg-amber" : "bg-paper hover:bg-soft"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        <label className={`flex flex-col gap-2.5 ${LABEL}`}>
          {t.options.turnTime}
          <select
            value={turnDuration}
            onChange={(e) => onDurationChange(Number(e.target.value))}
            className="h-12 px-3.5 bg-paper border-b-4 border-ink font-sans font-semibold text-lg text-ink focus:outline-none focus:border-brand"
          >
            {DURATION_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {t.common.duration(s)}
              </option>
            ))}
          </select>
        </label>

        {gameMode === "face-builder" && (
          <div className="flex flex-col gap-2.5">
            <span className={LABEL}>{t.options.frame}</span>
            <div className="flex flex-wrap gap-2">
              {FACE_TEMPLATE_OPTIONS.map((id) => (
                <button
                  key={id}
                  onClick={() => onFaceTemplateChange(id)}
                  aria-pressed={faceTemplate === id}
                  className={`${CHIP} ${
                    faceTemplate === id ? "bg-amber" : "bg-paper hover:bg-soft"
                  }`}
                >
                  {t.faceTemplates[id]}
                </button>
              ))}
            </div>
          </div>
        )}

        {gameMode === "face-builder" && faceTemplate !== "random" && (
          <div className="flex flex-col gap-2.5">
            <span className={LABEL}>{t.options.skinTone}</span>
            <div className="flex flex-wrap gap-2">
              {SKIN_TONES.map((tone) => (
                <button
                  key={tone.id}
                  onClick={() => onSkinToneChange(tone.color)}
                  title={t.skinTones[tone.id]}
                  aria-label={t.skinTones[tone.id]}
                  aria-pressed={skinTone === tone.color}
                  className={`w-11 h-11 rounded-full border-[3px] border-paper ${
                    skinTone === tone.color
                      ? "ring-4 ring-brand"
                      : "ring-2 ring-ink/25"
                  }`}
                  style={{ backgroundColor: tone.color }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
