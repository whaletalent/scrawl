"use client";
import { useState } from "react";
import { validateNickname, type NicknameProblem } from "@/lib/room-utils";
import { BASE_PATH, NEW_ROOM, roomPath } from "@/lib/routes";
import type { FaceTemplateOption, GameMode } from "@/types/game";
import { FACE_TEMPLATE_OPTIONS, SKIN_TONES } from "@/components/face-templates";
import { storeRoomOptions } from "@/lib/room-options";
import { useT } from "@/i18n/provider";

const MODES: { id: GameMode; count: string }[] = [
  { id: "party", count: "4-10" },
  { id: "split-body", count: "2" },
  { id: "face-builder", count: "2" },
  { id: "seam", count: "2-10" },
];

const DURATIONS = [15, 30, 45, 60, 90, 120, 180];

/**
 * A full page load, not `router.push`: the landing's design kit must be gone
 * (styles and scripts) before any game screen renders.
 */
function leaveTo(path: string) {
  window.location.assign(`${BASE_PATH}${path}`);
}

/** Play right away with just a nickname: create a room, or join one by its code. */
export function PlayForm({
  children,
}: {
  /** Shown under the form until the player picks create or join. */
  children?: React.ReactNode;
}) {
  const t = useT();
  const [nickname, setNickname] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [step, setStep] = useState<"initial" | "create" | "join">("initial");
  const [error, setError] = useState<
    { field: "nickname"; problem: NicknameProblem } | { field: "code" } | null
  >(null);
  const [gameMode, setGameMode] = useState<GameMode>("party");
  const [totalRounds, setTotalRounds] = useState(3);
  const [turnDuration, setTurnDuration] = useState(90);
  const [faceTemplate, setFaceTemplate] =
    useState<FaceTemplateOption>("random");
  const [skinTone, setSkinTone] = useState("#FDDCB5");

  function nicknameOk(): boolean {
    const problem = validateNickname(nickname);
    if (problem) setError({ field: "nickname", problem });
    return !problem;
  }

  function handleCreate() {
    if (!nicknameOk()) return;
    storeRoomOptions({
      nickname: nickname.trim(),
      gameMode,
      totalRounds,
      turnDuration,
      faceTemplate,
      skinTone,
      // Public rooms are for accounts.
      visibility: "private",
    });
    leaveTo(roomPath(NEW_ROOM));
  }

  function handleJoin() {
    if (!nicknameOk()) return;
    const code = roomCode.trim().toUpperCase();
    if (code.length < 5) {
      setError({ field: "code" });
      return;
    }
    sessionStorage.setItem("scrawl-nickname", nickname.trim());
    leaveTo(roomPath(code));
  }

  function submit() {
    if (step === "create") handleCreate();
    else if (step === "join") handleJoin();
  }

  // Every mode but Racha-tema lets the host pick the number of rounds.
  const pickRounds = gameMode !== "party";

  return (
    <div className="play-col">
      <div className="form play" role="group" aria-label={t.play.label}>
        <div className="field field--full">
          <label htmlFor="play-nickname">{t.nickname.label}</label>
          <input
            id="play-nickname"
            type="text"
            placeholder={t.nickname.placeholder}
            autoComplete="nickname"
            value={nickname}
            maxLength={16}
            aria-invalid={error?.field === "nickname" || undefined}
            aria-describedby="play-nickname-err"
            onChange={(e) => {
              setNickname(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
          <p
            className="field__error"
            id="play-nickname-err"
            hidden={error?.field !== "nickname"}
          >
            {error?.field === "nickname" ? t.nickname[error.problem] : ""}
          </p>
        </div>

        {step === "initial" && (
          <div className="btn-row step">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setStep("create")}
            >
              {t.play.create}
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setStep("join")}
            >
              {t.play.join}
            </button>
          </div>
        )}

        {step === "create" && (
          <>
            <div className="field field--full step">
              <span id="play-mode">{t.options.mode}</span>
              <div className="opt" role="group" aria-labelledby="play-mode">
                {MODES.map(({ id, count }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={gameMode === id}
                    onClick={() => setGameMode(id)}
                  >
                    {t.modes[id].name} ({count})
                  </button>
                ))}
              </div>
            </div>

            {pickRounds && (
              <div className="field">
                <span id="play-rounds">{t.options.rounds}</span>
                <div className="opt" role="group" aria-labelledby="play-rounds">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={totalRounds === n}
                      onClick={() => setTotalRounds(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className={pickRounds ? "field" : "field field--full"}>
              <label htmlFor="play-duration">{t.options.turnTime}</label>
              <select
                id="play-duration"
                value={turnDuration}
                onChange={(e) => setTurnDuration(Number(e.target.value))}
              >
                {DURATIONS.map((s) => (
                  <option key={s} value={s}>
                    {t.common.duration(s)}
                  </option>
                ))}
              </select>
            </div>

            {gameMode === "face-builder" && (
              <div className="field field--full">
                <span id="play-template">{t.options.frame}</span>
                <div
                  className="opt"
                  role="group"
                  aria-labelledby="play-template"
                >
                  {FACE_TEMPLATE_OPTIONS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={faceTemplate === id}
                      onClick={() => setFaceTemplate(id)}
                    >
                      {t.faceTemplates[id]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {gameMode === "face-builder" && faceTemplate !== "random" && (
              <div className="field field--full">
                <span id="play-skin">{t.options.skinTone}</span>
                <div
                  className="opt opt--swatch"
                  role="group"
                  aria-labelledby="play-skin"
                >
                  {SKIN_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      aria-label={t.skinTones[tone.id]}
                      aria-pressed={skinTone === tone.color}
                      onClick={() => setSkinTone(tone.color)}
                      style={{ backgroundColor: tone.color }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="btn-row step">
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleCreate}
              >
                {t.modes[gameMode].create}
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => {
                  setStep("initial");
                  setError(null);
                }}
              >
                {t.common.back}
              </button>
            </div>
          </>
        )}

        {step === "join" && (
          <>
            <div className="field field--full step">
              <label htmlFor="play-code">{t.lobby.roomCode}</label>
              <input
                id="play-code"
                type="text"
                className="play__code"
                placeholder={t.play.codePlaceholder}
                autoComplete="off"
                autoCapitalize="characters"
                value={roomCode}
                maxLength={5}
                aria-invalid={error?.field === "code" || undefined}
                aria-describedby="play-code-err"
                onChange={(e) => {
                  setRoomCode(e.target.value.toUpperCase());
                  setError(null);
                }}
                onKeyDown={(e) => e.key === "Enter" && submit()}
              />
              <p
                className="field__error"
                id="play-code-err"
                hidden={error?.field !== "code"}
              >
                {error?.field === "code" ? t.play.badCode : ""}
              </p>
            </div>
            <div className="btn-row step">
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleJoin}
              >
                {t.room.join}
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => {
                  setStep("initial");
                  setError(null);
                }}
              >
                {t.common.back}
              </button>
            </div>
          </>
        )}
      </div>
      {step === "initial" && children}
    </div>
  );
}
