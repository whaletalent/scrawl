"use client";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CircleNotch,
  PencilSimple,
} from "@phosphor-icons/react";
import { TimerBar } from "./timer-bar";
import { Avatar } from "@/components/account/avatar";
import { useT } from "@/i18n/provider";

/**
 * The top of every drawing screen: a way out, the round and what to draw on
 * one strip, and the timer on a taped note.
 */
export function DrawingHeader({
  round,
  totalRounds,
  title,
  srPrefix,
  endsAt,
}: {
  round: number;
  totalRounds: number;
  /** What to draw (the theme), or the mode's instruction. */
  title: string;
  /** Read before the title by screen readers only ("Draw: "). */
  srPrefix?: string;
  endsAt: number;
}) {
  const t = useT();
  return (
    <header className="w-full flex flex-wrap items-center justify-between gap-4">
      <Link
        href="/"
        aria-label={t.lobby.leave}
        className="tag press w-12 h-12 sm:w-15 sm:h-15 grid place-items-center text-brand"
      >
        <ArrowLeft aria-hidden="true" weight="bold" size={30} />
      </Link>

      <div className="order-3 sm:order-none flex-[1_1_100%] sm:flex-[1_1_26rem] max-w-3xl flex flex-wrap shadow-hard">
        <p className="min-h-13 sm:min-h-15 px-5 flex items-center gap-2.5 bg-ink text-paper font-display font-bold text-lg sm:text-xl">
          <PencilSimple aria-hidden="true" weight="bold" size={24} />
          {t.common.round(round, totalRounds)}
        </p>
        <h2 className="flex-[1_1_14rem] min-h-13 sm:min-h-15 px-5 sm:px-6 py-2 flex items-center bg-blush text-2xl sm:text-[1.75rem] leading-tight break-words">
          {srPrefix && <span className="sr-only">{srPrefix}</span>}
          {title}
        </h2>
      </div>

      <TimerBar endsAt={endsAt} />
    </header>
  );
}

export interface DrawingPart {
  name: string;
  avatarUrl?: string | null;
  /** "left half", "head and body"… */
  part: React.ReactNode;
}

type Status = "drawing" | "sending" | "received";

function Spinner({ size = 18 }: { size?: number }) {
  return (
    <CircleNotch
      aria-hidden="true"
      weight="bold"
      size={size}
      className="motion-safe:animate-spin"
    />
  );
}

function StatusBadge({ status }: { status: Status }) {
  const t = useT();
  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 text-sm font-semibold ${
        status === "received"
          ? "bg-mint text-ink"
          : status === "sending"
            ? "bg-amber/60 text-ink"
            : "text-muted"
      }`}
    >
      {status === "received" && (
        <Check aria-hidden="true" weight="bold" size={16} />
      )}
      {status === "sending" && <Spinner size={16} />}
      {t.drawing.status[status]}
    </span>
  );
}

/**
 * The bottom of every drawing screen: who draws which part and whether the
 * server has each drawing yet, and the send button. "Received" only shows
 * once the server has confirmed it (`drawing-received`), never on sending.
 */
export function DrawingFooter({
  me,
  partners,
  submitted,
  timeUp,
  mineReceived,
  waiting,
  onSubmit,
}: {
  me: DrawingPart;
  /** Everyone else drawing this picture, and whether the server has their drawing. */
  partners: (DrawingPart & { received: boolean })[];
  /** This page sent its drawing (it may not have arrived yet). */
  submitted: boolean;
  /** The server ended the turn and is collecting the drawings. */
  timeUp: boolean;
  mineReceived: boolean;
  /** What to say once every drawing of this picture is in but the turn goes on (party). */
  waiting: string;
  onSubmit: () => void;
}) {
  const t = useT();
  const myStatus: Status = mineReceived
    ? "received"
    : submitted || timeUp
      ? "sending"
      : "drawing";
  const statusOf = (received: boolean): Status =>
    received ? "received" : timeUp ? "sending" : "drawing";
  const missing = partners.filter((p) => !p.received).map((p) => p.name);

  // What the box beside the chips says once there is no button to press.
  const status = !mineReceived ? (
    <>
      <Spinner size={22} />
      {timeUp ? t.drawing.timeUpSending : t.drawing.sending}
    </>
  ) : missing.length > 0 ? (
    <>
      {timeUp ? (
        <Spinner size={22} />
      ) : (
        <Check aria-hidden="true" weight="bold" size={22} />
      )}
      {timeUp
        ? t.drawing.timeUpWaitingFor(missing)
        : partners.length === 1
          ? t.drawing.waitingPartner
          : t.drawing.waitingOthers}
    </>
  ) : (
    <>
      <Check aria-hidden="true" weight="bold" size={22} />
      {waiting}
    </>
  );

  return (
    // On a phone the toolbar rails push the footer below the fold: there the
    // send button sticks to the bottom of the screen, and the chips make way
    // for it (the status box below says what they would).
    <footer className="w-full max-w-[66rem] flex flex-wrap items-center justify-between gap-x-6 gap-y-4 max-sm:sticky max-sm:bottom-3 max-sm:z-10">
      <ul className="hidden sm:flex flex-wrap items-center gap-3">
        {[
          { ...me, status: myStatus },
          ...partners.map((p) => ({ ...p, status: statusOf(p.received) })),
        ].map((p, i) => (
          <li
            key={i}
            className="tag min-h-13 flex items-center gap-2.5 py-2 pl-2 pr-4"
          >
            <Avatar url={p.avatarUrl} name={p.name} size={36} />
            <div className="flex flex-col items-start gap-0.5">
              {p.part}
              <StatusBadge status={p.status} />
            </div>
          </li>
        ))}
      </ul>
      {!submitted && !timeUp ? (
        <button
          onClick={onSubmit}
          className="press max-sm:w-full flex-[0_1_22.5rem] min-h-15 sm:min-h-17 px-7 flex items-center justify-between gap-4 bg-brand text-white hover:bg-brand-dark font-display font-extrabold text-2xl sm:text-[1.75rem]"
        >
          {t.drawing.submit}
          <Check aria-hidden="true" weight="bold" size={30} />
        </button>
      ) : (
        <p
          role="status"
          className={`tag max-sm:w-full flex items-center gap-2.5 px-5 py-4 font-display font-bold text-lg ${
            mineReceived && missing.length === 0 ? "text-go" : "text-ink"
          }`}
        >
          {status}
        </p>
      )}
    </footer>
  );
}
