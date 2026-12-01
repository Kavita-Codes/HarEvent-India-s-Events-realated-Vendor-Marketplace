import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

function toDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function normalizeDate(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(String(value))) return String(value).slice(0, 10);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : toDateKey(date);
}

export default function AvailabilityCalendar({ bookings = [], blockedDates = [] }) {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1, 12);
  });
  const todayKey = toDateKey(new Date());
  const bookedDates = useMemo(
    () =>
      new Set(
        bookings
          .filter((booking) => ["Confirmed", "Completed"].includes(booking.status))
          .map((booking) => normalizeDate(booking.date))
          .filter(Boolean),
      ),
    [bookings],
  );
  const unavailableDates = useMemo(
    () => new Set(blockedDates.map((item) => normalizeDate(item.date)).filter(Boolean)),
    [blockedDates],
  );
  const days = useMemo(() => {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const offset = new Date(year, monthIndex, 1).getDay();
    const count = new Date(year, monthIndex + 1, 0).getDate();

    return Array.from({ length: offset + count }, (_, index) => {
      if (index < offset) return null;
      const date = new Date(year, monthIndex, index - offset + 1, 12);
      return { date, key: toDateKey(date) };
    });
  }, [month]);

  return (
    <div className="rounded-xl border border-[#EDE3E8] bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#4D3743]">
          <CalendarDays size={16} className="text-[#D4145A]" />
          {month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous availability month"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1, 12))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EDE2E8] text-[#806B77] hover:bg-[#FAF6F8]"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            aria-label="Next availability month"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1, 12))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EDE2E8] text-[#806B77] hover:bg-[#FAF6F8]"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-[#A08A96]">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <span key={day} className="py-2">{day}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          if (!day) return <span key={`empty-${index}`} className="min-h-10" aria-hidden="true" />;

          const isPast = day.key < todayKey;
          const isBooked = bookedDates.has(day.key);
          const isUnavailable = unavailableDates.has(day.key);
          const isToday = day.key === todayKey;
          const state = isBooked || isUnavailable
            ? "border-red-200 bg-red-50 text-red-700"
            : isPast
              ? "border-transparent bg-[#FAF8F9] text-[#B9ABB2]"
              : "border-emerald-100 bg-emerald-50 text-emerald-700";

          return (
            <span
              key={day.key}
              title={isBooked ? "Booked" : isUnavailable ? "Unavailable" : isPast ? "Past date" : "Available"}
              aria-label={`${day.date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}: ${isBooked ? "booked" : isUnavailable ? "unavailable" : isPast ? "past date" : "available"}`}
              className={`flex min-h-10 flex-col items-center justify-center rounded-lg border text-[12px] ${state} ${isToday ? "font-bold ring-1 ring-[#D4145A]" : ""}`}
            >
              {day.date.getDate()}
              {(isBooked || isUnavailable) && <span className="mt-0.5 h-1 w-1 rounded-full bg-red-500" />}
              {!isPast && !isBooked && !isUnavailable && <span className="mt-0.5 h-1 w-1 rounded-full bg-emerald-500" />}
            </span>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#F1E7EC] pt-3 text-[10px] text-[#806B77]">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-500" /> Booked / unavailable</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Available</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#B9ABB2]" /> Past date</span>
      </div>
    </div>
  );
}
