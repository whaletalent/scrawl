"use client";
import { Authors } from "@/components/account/authors";
import { authorsLabel, type GalleryDrawing } from "@/lib/gallery";
import { useI18n, useT } from "@/i18n/provider";

/** A gallery drawing as a thumbnail; a button when `onSelect` is given. */
export function DrawingCard({
  drawing,
  onSelect,
}: {
  drawing: GalleryDrawing;
  onSelect?: () => void;
}) {
  const t = useT();
  const image = (
    <img
      src={drawing.imageUrl}
      alt={t.reveal.drawingBy([authorsLabel(drawing)])}
      loading="lazy"
      className="w-full bg-white"
      style={{ aspectRatio: "800 / 600" }}
    />
  );
  if (!onSelect) return image;
  return (
    <button
      onClick={onSelect}
      className="block w-full outline-none ring-brand hover:ring-4 focus-visible:ring-4"
    >
      {image}
    </button>
  );
}

/** Who drew it, the theme (party) and when. */
export function DrawingCaption({ drawing }: { drawing: GalleryDrawing }) {
  const { t, locale } = useI18n();
  return (
    <div className="flex flex-col gap-1">
      <Authors
        className="text-ink"
        authors={drawing.authors.map((a) => ({
          name: a.name,
          avatarUrl: a.avatarUrl,
        }))}
      />
      {drawing.theme && (
        <p className="font-display font-bold text-lg leading-tight">
          {t.reveal.quote(drawing.theme)}
        </p>
      )}
      <p className="text-sm text-muted">
        {t.modes[drawing.gameMode].name} ·{" "}
        {new Date(drawing.createdAt).toLocaleDateString(locale)}
      </p>
    </div>
  );
}
