"use client";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/account/avatar";
import { art, type ArtName } from "@/components/brand/art";
import { usePublicRooms } from "@/hooks/use-public-rooms";
import { roomPath } from "@/lib/routes";
import type { GameMode } from "@/types/game";
import { useT } from "@/i18n/provider";

const TOY: Record<GameMode, ArtName> = {
  party: "mode-party",
  "split-body": "mode-split-body",
  "face-builder": "mode-face-builder",
  seam: "mode-seam",
};

/** Open public rooms, live from the game server. */
export function RoomList() {
  const t = useT();
  const router = useRouter();
  const { rooms, status } = usePublicRooms();

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-3xl">{t.rooms.title}</h2>
        {status === "ready" && (
          <span className="text-muted">{t.rooms.waiting(rooms.length)}</span>
        )}
      </div>

      {status === "connecting" ? (
        // The free game server sleeps when idle and takes a while to wake up.
        <p className="text-muted py-6">{t.rooms.waking}</p>
      ) : rooms.length === 0 ? (
        <p className="text-muted py-6">{t.rooms.none}</p>
      ) : (
        <ul className="flex flex-col">
          {rooms.map((room) => (
            <li
              key={room.code}
              className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3.5 odd:bg-soft hover:bg-amber/40"
            >
              <Avatar url={room.hostAvatarUrl} name={room.hostName} size={44} />
              <span className="flex-1 basis-40 min-w-0 font-display font-bold text-xl truncate">
                {t.rooms.roomOf(room.hostName)}
              </span>
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <img
                  src={art(TOY[room.gameMode])}
                  alt=""
                  className="w-8 h-8 object-contain"
                />
                {t.modes[room.gameMode].name}
              </span>
              <span className="text-muted tabular-nums">
                {t.rooms.capacity(room.playerCount, room.capacity)}
              </span>
              <button
                onClick={() => router.push(roomPath(room.code))}
                aria-label={t.rooms.joinRoomOf(room.hostName)}
                className="press min-h-11 px-5 bg-brand text-white hover:bg-brand-dark font-display font-bold text-lg"
              >
                {t.room.join}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
