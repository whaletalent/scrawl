"use client";
import { useT } from "@/i18n/provider";
import { getSilhouette } from "@/components/silhouettes";
import type { SplitDrawing, Player } from "@/types/game";
import {
  SaveButton,
  type GallerySaving,
} from "@/components/gallery/save-button";
import { DownloadDrawing } from "@/components/share/download-drawing";
import { composeSplitDrawing } from "@/lib/compose-drawing";
import { PairCard, PairResults, PLAYER_FILL, nameOf } from "./pair-results";

interface SplitRevealProps {
  drawings: SplitDrawing[];
  /** Both players drew every round. */
  players: Player[];
  saving: GallerySaving;
  isHost: boolean;
  onPlayAgain: () => void;
}

function Half({ src, alt }: { src: string | null; alt: string }) {
  const t = useT();
  return src ? (
    <img
      src={src}
      alt={alt}
      className="w-full h-1/2"
      style={{ objectFit: "fill" }}
    />
  ) : (
    <div className="w-full h-1/2 flex items-center justify-center bg-soft">
      <span className="text-muted">{t.results.notSent}</span>
    </div>
  );
}

export function SplitReveal({
  drawings,
  players,
  saving,
  isHost,
  onPlayAgain,
}: SplitRevealProps) {
  const t = useT();
  if (drawings.length === 0) {
    return <p className="sheet px-8 py-6 text-muted">{t.results.none}</p>;
  }
  const fill = (id: string) =>
    PLAYER_FILL[players.findIndex((p) => p.id === id) === 1 ? 1 : 0];

  return (
    <PairResults
      mode={t.modes["split-body"].name}
      players={players}
      rounds={drawings.length}
      isHost={isHost}
      onPlayAgain={onPlayAgain}
      title={t.results.splitTitle(drawings.length)}
      summary={t.results.splitSummary}
    >
      {drawings.map((drawing) => {
        const Silhouette = getSilhouette(drawing.silhouetteId);
        return (
          <PairCard
            key={drawing.round}
            round={drawing.round}
            total={drawings.length}
            picture={
              <div
                className="relative w-full flex flex-col bg-white border-2 border-soft-strong overflow-hidden"
                style={{ aspectRatio: "800 / 600" }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.04]">
                  <Silhouette className="w-full h-full" />
                </div>
                <Half src={drawing.topImageDataUrl} alt={t.results.topHalf} />
                <div className="absolute left-0 right-0 top-1/2 border-t-2 border-dashed border-brand/50 pointer-events-none" />
                <Half
                  src={drawing.bottomImageDataUrl}
                  alt={t.results.bottomHalf}
                />
              </div>
            }
            parts={[
              {
                name: nameOf(
                  players,
                  drawing.topPlayerId,
                  t.results.someoneWhoLeft,
                ),
                fill: fill(drawing.topPlayerId),
                what: t.split.top,
              },
              {
                name: nameOf(
                  players,
                  drawing.bottomPlayerId,
                  t.results.someoneWhoLeft,
                ),
                fill: fill(drawing.bottomPlayerId),
                what: t.results.legs,
              },
            ]}
            footer={
              <>
                <div className="flex-1 min-w-0">
                  <SaveButton
                    drawing={{ round: drawing.round }}
                    compose={() => composeSplitDrawing(drawing)}
                    saving={saving}
                  />
                </div>
                <DownloadDrawing compose={() => composeSplitDrawing(drawing)} />
              </>
            }
          />
        );
      })}
    </PairResults>
  );
}
