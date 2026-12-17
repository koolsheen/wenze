import type { HotelStatus } from "@roomi/shared";
import type { ManagedBooking } from "./store";
import { displayStatus } from "./store";
import { useBoT } from "./context";

export const inputCls =
  "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";
export const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50";
export const btnSecondary =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-sm font-semibold hover:border-ink disabled:opacity-50";
export const btnDanger =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50";

export function PageTitle({ children, actions }: { children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <h1 className="text-2xl font-extrabold">{children}</h1>
      <div className="ml-auto flex items-center gap-2">{actions}</div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white p-5 ring-1 ring-black/5 ${className}`}>{children}</div>;
}

export function Field({ label, error, help, children }: { label: string; error?: string; help?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold">{label}</span>
      {children}
      {help && !error && <span className="mt-1 block text-xs text-muted">{help}</span>}
      {error && <span className="mt-1 block text-xs font-semibold text-red-600">{error}</span>}
    </label>
  );
}

const HOTEL_TONE: Record<HotelStatus, string> = {
  draft: "bg-gray-100 text-gray-700",
  pending: "bg-sun-100 text-sun-500",
  live: "bg-brand-50 text-brand-700",
  paused: "bg-gray-100 text-gray-700",
  rejected: "bg-red-50 text-red-700",
};

export function HotelStatusBadge({ status }: { status: HotelStatus }) {
  const { bt } = useBoT();
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${HOTEL_TONE[status]}`}>{bt(`hotels.status.${status}`)}</span>;
}

const BOOKING_TONE = {
  confirmed: "bg-brand-50 text-brand-700",
  arrived: "bg-ink text-white",
  pending_payment: "bg-sun-100 text-sun-500",
  cancelled: "bg-red-50 text-red-700",
} as const;

export function BookingStatusBadge({ booking }: { booking: ManagedBooking }) {
  const { bt } = useBoT();
  const s = displayStatus(booking);
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${BOOKING_TONE[s]}`}>{bt(`bookings.status.${s}`)}</span>;
}

export function NotAllowed({ notFound }: { notFound?: boolean }) {
  const { bt } = useBoT();
  return <Card className="text-center text-muted">{bt(notFound ? "bo.notFound" : "bo.notAllowed")}</Card>;
}
