import { useMemo, useState } from "react";
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  IndianRupee,
  MapPin,
  Phone,
  Plus,
} from "lucide-react";
import { formatCurrency, formatDate } from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import {
  Badge,
  Button,
  EmptyState,
  Field,
  inputClass,
  Modal,
  PageHeader,
  Panel,
  SectionHeading,
} from "./VendorUI";

const eventTypes = [
  "Wedding",
  "Sangeet",
  "Reception",
  "Birthday",
  "Corporate Event",
  "Anniversary",
  "Engagement",
  "Other",
];

const statusTones = {
  Confirmed: "green",
  Completed: "blue",
  Cancelled: "gray",
};

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(value) {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function emptyBooking() {
  return {
    customerName: "",
    phone: "",
    eventType: "Wedding",
    date: toDateKey(new Date()),
    time: "",
    venue: "",
    amount: "",
    notes: "",
  };
}

export default function Bookings() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1, 12);
  });
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyBooking);
  const [errors, setErrors] = useState({});
  const [blockDate, setBlockDate] = useState("");
  const [blockReason, setBlockReason] = useState("");

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  }, []);
  const todayKey = toDateKey(today);
  const upcomingBookings = useMemo(
    () =>
      workspace.bookings
        .filter((booking) => booking.status === "Confirmed" && (!parseDateKey(booking.date) || parseDateKey(booking.date) >= today))
        .sort((a, b) => String(a.date).localeCompare(String(b.date))),
    [workspace.bookings, today],
  );
  const completedBookings = workspace.bookings.filter((booking) => booking.status === "Completed");
  const upcomingValue = upcomingBookings.reduce((total, booking) => total + Number(booking.amount || 0), 0);
  const blockedDates = [...workspace.availability.blockedDates].sort((a, b) => a.date.localeCompare(b.date));

  const calendarDays = useMemo(() => {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const offset = month.getDay();
    const count = new Date(year, monthIndex + 1, 0).getDate();

    return Array.from({ length: offset + count }, (_, index) => {
      const date = new Date(year, monthIndex, index - offset, 12);
      return {
        date,
        key: toDateKey(date),
        inMonth: date.getMonth() === monthIndex,
      };
    });
  }, [month]);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function openCreate(date = todayKey) {
    setForm({ ...emptyBooking(), date });
    setErrors({});
    setCreateOpen(true);
  }

  function createBooking(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.customerName.trim()) nextErrors.customerName = "Enter the customer name.";
    if (!form.phone.trim()) nextErrors.phone = "Enter a contact number.";
    if (!form.eventType) nextErrors.eventType = "Choose an event type.";
    if (!form.date) nextErrors.date = "Choose an event date.";
    else if (form.date < todayKey) nextErrors.date = "Choose today or a future date.";
    if (form.amount && Number(form.amount) < 0) nextErrors.amount = "Amount cannot be negative.";
    if (workspace.availability.blockedDates.some((item) => item.date === form.date)) {
      nextErrors.date = "This date is blocked. Choose another date or unblock it first.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const booking = {
      id: `booking-${Date.now()}`,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      eventType: form.eventType,
      date: form.date,
      time: form.time,
      venue: form.venue.trim(),
      amount: form.amount ? Number(form.amount) : 0,
      notes: form.notes.trim(),
      status: "Confirmed",
      createdAt: new Date().toISOString(),
    };

    updateWorkspace((current) => ({
      ...current,
      bookings: [...current.bookings, booking],
      buddyEvents: [
        ...current.buddyEvents,
        {
          id: `event-${Date.now()}`,
          bookingId: booking.id,
          title: `${booking.customerName}'s ${booking.eventType}`,
          date: formatDate(booking.date),
          dateKey: booking.date,
          time: booking.time || "Time not set",
          venue: booking.venue || "Venue not added",
          role: "Vendor",
          buddy: null,
          status: "Confirmed",
          tasks: [
            { id: `task-${Date.now()}-1`, label: "Confirm event requirements", done: false },
            { id: `task-${Date.now()}-2`, label: "Share the delivery plan", done: false },
            { id: `task-${Date.now()}-3`, label: "Finalize venue access", done: false },
          ],
          messages: [],
        },
      ],
    }));
    setCreateOpen(false);
    notify("Booking added to your calendar and Event Buddy checklist.");
  }

  function updateBookingStatus(id, status) {
    updateWorkspace((current) => ({
      ...current,
      bookings: current.bookings.map((booking) => booking.id === id ? { ...booking, status } : booking),
      buddyEvents: current.buddyEvents.map((event) => event.bookingId === id ? { ...event, status } : event),
    }));
    notify(status === "Completed" ? "Booking marked as completed." : "Booking cancelled.");
  }

  function blockSelectedDate(event) {
    event.preventDefault();
    if (!blockDate) {
      notify("Choose a date to block.", "error");
      return;
    }
    if (workspace.availability.blockedDates.some((item) => item.date === blockDate)) {
      notify("This date is already blocked.", "error");
      return;
    }
    if (workspace.bookings.some((booking) => booking.date === blockDate && booking.status === "Confirmed")) {
      notify("This date has a confirmed booking and cannot be blocked.", "error");
      return;
    }

    updateWorkspace((current) => ({
      ...current,
      availability: {
        blockedDates: [...current.availability.blockedDates, { date: blockDate, reason: blockReason.trim() }],
      },
    }));
    setBlockDate("");
    setBlockReason("");
    notify("Date blocked on your availability calendar.");
  }

  function unblockDate(date) {
    updateWorkspace((current) => ({
      ...current,
      availability: {
        blockedDates: current.availability.blockedDates.filter((item) => item.date !== date),
      },
    }));
    notify("Date is available again.");
  }

  function exportBookings() {
    const rows = [
      ["Customer", "Phone", "Event", "Date", "Time", "Venue", "Amount", "Status"],
      ...workspace.bookings.map((booking) => [
        booking.customerName,
        booking.phone,
        booking.eventType,
        booking.date,
        booking.time,
        booking.venue,
        booking.amount,
        booking.status,
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "harevent-vendor-bookings.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Booking report exported as CSV.");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Schedule management"
        title="Bookings & Calendar"
        description="Manage confirmed events, protect your availability, and keep every delivery organized."
        actions={
          <>
            <Button variant="secondary" onClick={exportBookings} disabled={workspace.bookings.length === 0}><Download size={15} /> Export</Button>
            <Button onClick={() => openCreate()}><Plus size={16} /> Add booking</Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Panel className="p-5"><p className="text-[12px] text-[#8D7683]">Upcoming bookings</p><p className="mt-2 text-[25px] font-semibold text-[#382830]">{upcomingBookings.length}</p></Panel>
        <Panel className="p-5"><p className="text-[12px] text-[#8D7683]">Confirmed value</p><p className="mt-2 text-[25px] font-semibold text-[#382830]">{formatCurrency(upcomingValue)}</p></Panel>
        <Panel className="p-5"><p className="text-[12px] text-[#8D7683]">Completed events</p><p className="mt-2 text-[25px] font-semibold text-[#382830]">{completedBookings.length}</p></Panel>
        <Panel className="p-5"><p className="text-[12px] text-[#8D7683]">Blocked dates</p><p className="mt-2 text-[25px] font-semibold text-[#382830]">{blockedDates.length}</p></Panel>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <Panel>
          <SectionHeading
            icon={CalendarDays}
            title="Booking calendar"
            description="Select an available date to add a booking."
            action={
              <div className="flex items-center gap-1">
                <button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1, 12))} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EDE2E8] text-[#806B77] hover:bg-[#FAF6F8]"><ChevronLeft size={15} /></button>
                <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1, 12))} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EDE2E8] text-[#806B77] hover:bg-[#FAF6F8]"><ChevronRight size={15} /></button>
              </div>
            }
          />
          <div className="p-4 sm:p-6">
            <h3 className="mb-4 text-center text-[14px] font-semibold text-[#4B3541]">
              {month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
            </h3>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-[#A08A96]">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day} className="py-2">{day}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day) => {
                const dayBookings = workspace.bookings.filter((booking) => booking.date === day.key && booking.status === "Confirmed");
                const blocked = workspace.availability.blockedDates.some((item) => item.date === day.key);
                const isPast = day.key < todayKey;
                const isToday = day.key === todayKey;

                return (
                  <button
                    key={day.key}
                    type="button"
                    disabled={!day.inMonth || isPast || blocked}
                    onClick={() => openCreate(day.key)}
                    aria-label={`${formatDate(day.key)}${blocked ? ", blocked" : dayBookings.length ? `, ${dayBookings.length} booking` : ", available"}`}
                    className={`relative flex min-h-12 flex-col items-center justify-center rounded-lg border text-[12px] transition-colors sm:min-h-14 ${
                      !day.inMonth
                        ? "border-transparent text-transparent"
                        : blocked
                          ? "border-[#EFE3E9] bg-[#F7F3F5] text-[#B5A3AE]"
                          : isPast
                            ? "border-transparent text-[#C9BBC3]"
                            : "border-[#F0E5EA] bg-white text-[#654B59] hover:border-[#E3A47F] hover:bg-[#FFF9F5]"
                    } ${isToday ? "font-bold text-[#B84A16] ring-1 ring-[#E3A47F]" : ""}`}
                  >
                    <span>{day.date.getDate()}</span>
                    {dayBookings.length > 0 && <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#238B52]" />}
                    {blocked && <span className="mt-1 text-[8px] font-medium uppercase">Blocked</span>}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#F3E9EE] pt-4 text-[10px] text-[#927D88]">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#238B52]" /> Confirmed booking</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#D8C9D1]" /> Blocked date</span>
            </div>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel>
            <SectionHeading title="Block unavailable dates" description="Prevent new bookings on days you cannot accept." />
            <form onSubmit={blockSelectedDate} className="space-y-4 p-5 sm:p-6">
              <Field label="Date to block"><input className={inputClass} type="date" min={todayKey} value={blockDate} onChange={(event) => setBlockDate(event.target.value)} /></Field>
              <Field label="Reason" hint="Optional · For your internal reference"><input className={inputClass} value={blockReason} onChange={(event) => setBlockReason(event.target.value)} maxLength={120} placeholder="e.g. Out of station" /></Field>
              <Button variant="secondary" type="submit" className="w-full"><Ban size={15} /> Block date</Button>
            </form>
          </Panel>

          <Panel>
            <SectionHeading title="Blocked dates" description="Unblock a date when you are available again." />
            {blockedDates.length === 0 ? (
              <div className="px-5 py-8 text-center text-[12px] leading-6 text-[#9A8590] sm:px-6">No dates are currently blocked.</div>
            ) : (
              <div className="divide-y divide-[#F3E9EE]">
                {blockedDates.map((item) => (
                  <div key={item.date} className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
                    <div><p className="text-[13px] font-medium text-[#59414D]">{formatDate(item.date)}</p>{item.reason && <p className="mt-1 text-[11px] text-[#A08A96]">{item.reason}</p>}</div>
                    <Button variant="ghost" size="sm" onClick={() => unblockDate(item.date)}>Unblock</Button>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>

      <Panel className="mt-6">
        <SectionHeading title="Upcoming bookings" description="Keep customer details and event delivery status up to date." action={<Badge tone="green">{upcomingBookings.length} confirmed</Badge>} />
        {upcomingBookings.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No upcoming bookings"
            description="Add a confirmed event manually or mark a qualified customer inquiry as booked."
            action={<Button size="sm" onClick={() => openCreate()}><Plus size={14} /> Add your first booking</Button>}
          />
        ) : (
          <div className="divide-y divide-[#F3E9EE]">
            {upcomingBookings.map((booking) => (
              <div key={booking.id} className="flex flex-col gap-4 px-5 py-5 lg:flex-row lg:items-center lg:justify-between sm:px-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="text-[14px] font-semibold text-[#4A3541]">{booking.customerName}</h3><Badge tone={statusTones[booking.status]}>{booking.status}</Badge></div>
                  <p className="mt-1.5 text-[12px] text-[#927D88]">{booking.eventType}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#806673]">
                    <span className="flex items-center gap-1.5"><CalendarDays size={13} />{formatDate(booking.date)}</span>
                    {booking.time && <span className="flex items-center gap-1.5"><Clock3 size={13} />{booking.time}</span>}
                    {booking.venue && <span className="flex items-center gap-1.5"><MapPin size={13} />{booking.venue}</span>}
                    <a href={`tel:${booking.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 hover:text-[#B84A16]"><Phone size={13} />{booking.phone}</a>
                  </div>
                  {booking.notes && <p className="mt-3 max-w-2xl text-[12px] leading-5 text-[#927D88]">{booking.notes}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                  <span className="text-[14px] font-semibold text-[#B84A16]">{formatCurrency(booking.amount)}</span>
                  <Button variant="secondary" size="sm" onClick={() => updateBookingStatus(booking.id, "Completed")}><CheckCircle2 size={14} /> Complete</Button>
                  <Button variant="ghost" size="sm" onClick={() => updateBookingStatus(booking.id, "Cancelled")}>Cancel</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add a confirmed booking"
        description="This booking will also appear in Event Buddy with a starter delivery checklist."
        size="lg"
        footer={<><Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button><Button type="submit" form="create-booking-form"><Plus size={15} /> Add booking</Button></>}
      >
        <form id="create-booking-form" onSubmit={createBooking} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Customer name" required error={errors.customerName}><input className={inputClass} value={form.customerName} onChange={(event) => updateField("customerName", event.target.value)} placeholder="Full name" autoComplete="name" /></Field>
            <Field label="Contact number" required error={errors.phone}><input className={inputClass} type="tel" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} placeholder="+91 98765 43210" autoComplete="tel" /></Field>
            <Field label="Event type" required error={errors.eventType}><select className={inputClass} value={form.eventType} onChange={(event) => updateField("eventType", event.target.value)}>{eventTypes.map((type) => <option key={type}>{type}</option>)}</select></Field>
            <Field label="Booking amount" error={errors.amount} hint="Leave blank if the amount is not finalized"><div className="relative"><IndianRupee size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A48D99]" /><input className={`${inputClass} pl-9`} type="number" min="0" value={form.amount} onChange={(event) => updateField("amount", event.target.value)} placeholder="50000" /></div></Field>
            <Field label="Event date" required error={errors.date}><input className={inputClass} type="date" min={todayKey} value={form.date} onChange={(event) => updateField("date", event.target.value)} /></Field>
            <Field label="Event time"><input className={inputClass} type="time" value={form.time} onChange={(event) => updateField("time", event.target.value)} /></Field>
          </div>
          <Field label="Venue"><input className={inputClass} value={form.venue} onChange={(event) => updateField("venue", event.target.value)} placeholder="Venue name and city" /></Field>
          <Field label="Internal notes"><textarea className={`${inputClass} h-28 resize-y py-3`} value={form.notes} onChange={(event) => updateField("notes", event.target.value)} maxLength={600} placeholder="Requirements, access details, or delivery reminders..." /></Field>
        </form>
      </Modal>
    </div>
  );
}
