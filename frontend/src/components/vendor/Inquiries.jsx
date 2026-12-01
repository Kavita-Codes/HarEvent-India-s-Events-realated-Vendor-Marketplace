import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  IndianRupee,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Users,
} from "lucide-react";
import { Reveal } from "../MainAnimation";
import { isPreviewInquiry, previewEnquiry } from "../../data/enquiry";
import { formatCurrency, formatDate } from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  Field,
  inputClass,
  MetricCard,
  Modal,
  PageHeader,
  Panel,
  SearchInput,
  SectionHeading,
  Tabs,
} from "./VendorUI";

const filters = ["All", "New", "Accepted", "Rejected"];
const statusTones = { New: "pink", Accepted: "green", Rejected: "gray" };

function displayStatus(status) {
  if (status === "Responded" || status === "Booked") return "Accepted";
  if (status === "Archived") return "Rejected";
  return filters.includes(status) ? status : "New";
}

function dateKey(value) {
  if (!value || ["flexible", "not specified", "date not set"].includes(String(value).toLowerCase())) {
    return "";
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return String(value);

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function receivedRaw(inquiry) {
  return inquiry?.createdAt || inquiry?.receivedAt || inquiry?.received || "";
}

function formatInquiryDate(value) {
  const normalized = dateKey(value);
  return normalized ? formatDate(normalized) : value || "Date not set";
}

function timestamp(value) {
  return Date.parse(value || "") || 0;
}

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function Inquiries() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const [previewInquiry, setPreviewInquiry] = useState(previewEnquiry);
  const [activeFilter, setActiveFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [eventDateFrom, setEventDateFrom] = useState("");
  const [eventDateTo, setEventDateTo] = useState("");
  const [receivedDateFrom, setReceivedDateFrom] = useState("");
  const [receivedDateTo, setReceivedDateTo] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [reply, setReply] = useState("");

  const isShowingPreview = workspace.inquiries.length === 0;
  const displayInquiries = useMemo(
    () => (isShowingPreview ? [previewInquiry] : workspace.inquiries),
    [isShowingPreview, previewInquiry, workspace.inquiries],
  );
  const sortedInquiries = useMemo(
    () => [...displayInquiries].sort((a, b) => timestamp(b.createdAt) - timestamp(a.createdAt)),
    [displayInquiries],
  );
  const selectedInquiry = displayInquiries.find((inquiry) => inquiry.id === selectedId);
  const hasConfirmedBooking = Boolean(
    selectedInquiry && workspace.bookings.some((booking) => booking.inquiryId === selectedInquiry.id),
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        filters.map((filter) => [
          filter,
          filter === "All"
            ? displayInquiries.length
            : displayInquiries.filter((inquiry) => displayStatus(inquiry.status) === filter).length,
        ]),
      ),
    [displayInquiries],
  );

  const filteredInquiries = useMemo(() => {
    const term = query.trim().toLowerCase();
    return sortedInquiries.filter((inquiry) => {
      const eventDate = dateKey(inquiry.date);
      const receivedDate = dateKey(receivedRaw(inquiry));
      const matchesStatus = activeFilter === "All" || displayStatus(inquiry.status) === activeFilter;
      const matchesQuery =
        !term ||
        [inquiry.name, inquiry.event, inquiry.city, inquiry.email, inquiry.phone]
          .some((value) => value?.toLowerCase().includes(term));
      const matchesEventDate =
        (!eventDateFrom || (eventDate && eventDate >= eventDateFrom)) &&
        (!eventDateTo || (eventDate && eventDate <= eventDateTo));
      const matchesReceivedDate =
        (!receivedDateFrom || (receivedDate && receivedDate >= receivedDateFrom)) &&
        (!receivedDateTo || (receivedDate && receivedDate <= receivedDateTo));
      return matchesStatus && matchesQuery && matchesEventDate && matchesReceivedDate;
    });
  }, [sortedInquiries, activeFilter, query, eventDateFrom, eventDateTo, receivedDateFrom, receivedDateTo]);

  const hasActiveFilters =
    activeFilter !== "All" ||
    Boolean(query.trim()) ||
    Boolean(eventDateFrom || eventDateTo || receivedDateFrom || receivedDateTo);
  const exportableInquiries = filteredInquiries.filter((inquiry) => !isPreviewInquiry(inquiry));

  function openInquiry(inquiry) {
    setSelectedId(inquiry.id);
    setReply("");
  }

  function sendReply(event) {
    event.preventDefault();
    const message = reply.trim();
    if (!message || !selectedInquiry) return;

    const newReply = { message, at: new Date().toISOString() };

    if (isPreviewInquiry(selectedInquiry)) {
      setPreviewInquiry((current) => ({
        ...current,
        replies: [...(current.replies || []), newReply],
      }));
      setReply("");
      notify("Preview reply saved locally; it was not sent to a customer.");
      return;
    }

    updateWorkspace((current) => ({
      ...current,
      inquiries: current.inquiries.map((inquiry) =>
        inquiry.id === selectedInquiry.id
          ? { ...inquiry, replies: [...(inquiry.replies || []), newReply] }
          : inquiry,
      ),
    }));
    setReply("");
    notify("Your reply has been saved to this inquiry.");
  }

  function acceptInquiry() {
    if (!selectedInquiry) return;

    if (isPreviewInquiry(selectedInquiry)) {
      setPreviewInquiry((current) => ({ ...current, status: "Accepted" }));
      setSelectedId(null);
      notify("Preview marked as accepted. No booking was created.");
      return;
    }

    const eventDate = dateKey(selectedInquiry.date);
    if (!eventDate) {
      notify("A specific event date is required before confirming this booking.", "error");
      return;
    }
    if (eventDate < todayKey()) {
      notify("This event date has passed. Update the inquiry before accepting it.", "error");
      return;
    }
    if (workspace.availability.blockedDates.some((item) => item.date === eventDate)) {
      notify("This event date is blocked. Update availability before accepting.", "error");
      return;
    }

    const existingBooking = workspace.bookings.find(
      (booking) =>
        booking.inquiryId === selectedInquiry.id ||
        (booking.date === eventDate && booking.status === "Confirmed"),
    );
    if (existingBooking?.inquiryId === selectedInquiry.id) {
      notify("This inquiry already has a confirmed booking.");
      return;
    }
    if (existingBooking) {
      notify("This date already has a confirmed booking.", "error");
      return;
    }

    const booking = {
      id: `booking-inquiry-${selectedInquiry.id}`,
      inquiryId: selectedInquiry.id,
      customerName: selectedInquiry.name,
      phone: selectedInquiry.phone || "",
      eventType: selectedInquiry.event || "Event",
      date: eventDate,
      time: "",
      venue: selectedInquiry.city || "",
      amount: Number(selectedInquiry.budget) || 0,
      notes: selectedInquiry.message || "",
      status: "Confirmed",
      createdAt: new Date().toISOString(),
    };

    updateWorkspace((current) => ({
      ...current,
      inquiries: current.inquiries.map((inquiry) =>
        inquiry.id === selectedInquiry.id ? { ...inquiry, status: "Accepted" } : inquiry,
      ),
      bookings: [...current.bookings, booking],
    }));
    setSelectedId(null);
    notify(`${selectedInquiry.name}'s inquiry was accepted and added to your bookings.`);
  }

  function rejectInquiry() {
    if (!selectedInquiry) return;

    if (isPreviewInquiry(selectedInquiry)) {
      setPreviewInquiry((current) => ({ ...current, status: "Rejected" }));
      setSelectedId(null);
      notify("Preview marked as rejected. No real inquiry was changed.");
      return;
    }

    updateWorkspace((current) => ({
      ...current,
      inquiries: current.inquiries.map((inquiry) =>
        inquiry.id === selectedInquiry.id ? { ...inquiry, status: "Rejected" } : inquiry,
      ),
    }));
    setSelectedId(null);
    notify("Inquiry marked as rejected.");
  }

  function exportInquiries() {
    const rows = [
      ["Customer", "Phone", "Email", "Event", "Event date", "Inquiry received", "City", "Guests", "Budget", "Status"],
      ...exportableInquiries.map((inquiry) => [
        inquiry.name,
        inquiry.phone,
        inquiry.email,
        inquiry.event,
        inquiry.date,
        receivedRaw(inquiry),
        inquiry.city,
        inquiry.guests,
        inquiry.budget,
        displayStatus(inquiry.status),
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "harevent-vendor-inquiries.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Inquiry report exported as CSV.");
  }

  function clearFilters() {
    setQuery("");
    setActiveFilter("All");
    setEventDateFrom("");
    setEventDateTo("");
    setReceivedDateFrom("");
    setReceivedDateTo("");
  }

  const newCount = workspace.inquiries.filter((inquiry) => displayStatus(inquiry.status) === "New").length;
  const acceptedCount = workspace.inquiries.filter((inquiry) => displayStatus(inquiry.status) === "Accepted").length;
  const rejectedCount = workspace.inquiries.filter((inquiry) => displayStatus(inquiry.status) === "Rejected").length;

  return (
    <div>
      <PageHeader
        eyebrow="Lead management"
        title="Inquiries"
        description="Review customer requests, check contact details, and accept suitable events into your calendar."
        actions={
          <Button variant="secondary" onClick={exportInquiries} disabled={exportableInquiries.length === 0}>
            <Download size={15} /> Export CSV
          </Button>
        }
      />

      <Reveal>
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
          <MetricCard
            icon={MessageSquare}
            label="Total inquiries"
            value={workspace.inquiries.length}
            detail={isShowingPreview ? "No real requests · 1 preview below" : "Real customer requests"}
            tone="pink"
          />
          <MetricCard icon={CheckCircle2} label="Accepted" value={acceptedCount} detail="Real bookings confirmed" tone="green" />
          <MetricCard icon={IndianRupee} label="New to review" value={newCount} detail={`${rejectedCount} real rejected`} tone="blue" />
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <Panel>
          <SectionHeading
            title="Customer inquiries"
            description="Latest requests appear first. Use the date filters to narrow down event or inquiry dates."
            action={
              <Badge tone="pink">
                {workspace.inquiries.length} real{isShowingPreview ? " · 1 preview" : ""}
              </Badge>
            }
          />
          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <Tabs
                tabs={filters.map((filter) => ({ value: filter, label: filter, count: counts[filter] }))}
                active={activeFilter}
                onChange={setActiveFilter}
              />
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Search customer, contact, or event"
                className="lg:w-[300px]"
              />
            </div>

            <div className="grid gap-3 rounded-xl border border-[#F0E4EA] bg-[#FCFAFB] p-4 sm:grid-cols-2 xl:grid-cols-4">
              <Field label="Event date from">
                <input className={inputClass} type="date" value={eventDateFrom} onChange={(event) => setEventDateFrom(event.target.value)} />
              </Field>
              <Field label="Event date to">
                <input className={inputClass} type="date" value={eventDateTo} onChange={(event) => setEventDateTo(event.target.value)} />
              </Field>
              <Field label="Inquiry received from">
                <input className={inputClass} type="date" value={receivedDateFrom} onChange={(event) => setReceivedDateFrom(event.target.value)} />
              </Field>
              <Field label="Inquiry received to">
                <input className={inputClass} type="date" value={receivedDateTo} onChange={(event) => setReceivedDateTo(event.target.value)} />
              </Field>
            </div>

            {filteredInquiries.length === 0 ? (
              <>
                <EmptyState
                  title={workspace.inquiries.length || hasActiveFilters ? "No inquiries found" : "No real enquiries yet"}
                  description={
                    workspace.inquiries.length || hasActiveFilters
                      ? "Adjust your search, status, or date filters."
                      : "A customer request appears here after someone submits the inquiry form on your published storefront. This inbox shows real submissions only."
                  }
                  action={
                    workspace.inquiries.length || hasActiveFilters ? (
                      <Button variant="secondary" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    ) : (
                      <Link
                        to="/vendor-dashboard/storefront"
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E5D6DE] bg-white px-3.5 text-[13px] font-semibold text-[#604B56] transition hover:border-[#D4145A]/35 hover:bg-[#FFF7FA] hover:text-[#D4145A]"
                      >
                        Open storefront settings <ArrowRight size={14} />
                      </Link>
                    )
                  }
                />
                {!workspace.inquiries.length && !hasActiveFilters && (
                  <section
                    aria-label="How real enquiries work"
                    className="mx-5 mb-5 rounded-xl border border-[#F0E4EA] bg-[#FCFAFB] p-4 sm:mx-6 sm:mb-6 sm:p-5"
                  >
                    <h3 className="text-[14px] font-semibold text-[#4E3744]">How a real enquiry reaches you</h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-[12px] font-semibold text-[#D4145A]">1. Customer sends a request</p>
                        <p className="mt-1 text-[12px] leading-5 text-[#8F7783]">
                          On your published storefront, they submit their name, contact details, event, date, guests, budget, and message.
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] font-semibold text-[#D4145A]">2. Review the real details</p>
                        <p className="mt-1 text-[12px] leading-5 text-[#8F7783]">
                          The request appears here as New. Select View on its row to check contact information and event requirements.
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] font-semibold text-[#D4145A]">3. Accept or reject</p>
                        <p className="mt-1 text-[12px] leading-5 text-[#8F7783]">
                          Choose Accept &amp; confirm booking to add it to Bookings, or Reject inquiry to mark it rejected.
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 border-t border-[#F0E4EA] pt-3 text-[11px] leading-5 text-[#927D88]">
                      Current version note: enquiries are saved in this browser’s workspace. Receiving and syncing requests across different devices requires a backend connection.
                    </p>
                  </section>
                )}
              </>
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[1080px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#F0E4EA] text-[10px] font-bold uppercase tracking-[0.1em] text-[#A38D98]">
                        <th className="px-3 py-3">Customer &amp; contact</th>
                        <th className="px-3 py-3">Event</th>
                        <th className="px-3 py-3">Event date</th>
                        <th className="px-3 py-3">Budget</th>
                        <th className="px-3 py-3">Inquiry received</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4EAEF]">
                      {filteredInquiries.map((inquiry) => {
                        const status = displayStatus(inquiry.status);
                        return (
                          <tr key={inquiry.id} className="group transition hover:bg-[#FFFCFD]">
                            <td className="px-3 py-4">
                              <div className="flex items-center gap-3">
                                <Avatar name={inquiry.name} size="sm" />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="truncate text-[13px] font-semibold text-[#4E3744]">{inquiry.name}</p>
                                    {isPreviewInquiry(inquiry) && <Badge tone="gray">Preview</Badge>}
                                  </div>
                                  <a href={`tel:${(inquiry.phone || "").replace(/\s/g, "")}`} className="mt-0.5 block text-[11px] text-[#9A8490] hover:text-[#D4145A]">
                                    {inquiry.phone || "No phone"}
                                  </a>
                                  {inquiry.email && (
                                    <a href={`mailto:${inquiry.email}`} className="block truncate text-[11px] text-[#9A8490] hover:text-[#D4145A]">
                                      {inquiry.email}
                                    </a>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-4">
                              <p className="text-[13px] font-medium text-[#5C4551]">{inquiry.event || "Event inquiry"}</p>
                              <p className="mt-1 text-[11px] text-[#A08A95]">
                                {inquiry.city || "Location not shared"}
                                {inquiry.guests ? ` · ${inquiry.guests} guests` : ""}
                              </p>
                            </td>
                            <td className="px-3 py-4 text-[12px] text-[#806673]">{formatInquiryDate(inquiry.date)}</td>
                            <td className="px-3 py-4 text-[12px] font-semibold text-[#6D5060]">
                              {Number(inquiry.budget) > 0 ? formatCurrency(inquiry.budget) : "Not shared"}
                            </td>
                            <td className="px-3 py-4 text-[12px] text-[#927A86]">{formatInquiryDate(receivedRaw(inquiry))}</td>
                            <td className="px-3 py-4">
                              <Badge tone={statusTones[status]}>{status}</Badge>
                            </td>
                            <td className="px-3 py-4 text-right">
                              <Button variant={status === "New" ? "primary" : "secondary"} size="sm" onClick={() => openInquiry(inquiry)}>
                                View <ArrowRight size={13} />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-3 lg:hidden">
                  {filteredInquiries.map((inquiry) => {
                    const status = displayStatus(inquiry.status);
                    return (
                      <button
                        key={inquiry.id}
                        type="button"
                        onClick={() => openInquiry(inquiry)}
                        className="w-full rounded-xl border border-[#F0E2E9] bg-[#FFFCFD] p-4 text-left transition hover:border-[#E7C2D1] hover:bg-white"
                      >
                        <div className="flex items-start gap-3">
                          <Avatar name={inquiry.name} size="sm" />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="truncate text-[13px] font-semibold text-[#4E3744]">{inquiry.name}</span>
                              {isPreviewInquiry(inquiry) && <Badge tone="gray">Preview</Badge>}
                              <Badge tone={statusTones[status]}>{status}</Badge>
                            </span>
                            <span className="mt-1 block text-[12px] text-[#8F7783]">
                              {inquiry.event || "Event inquiry"} · {formatInquiryDate(inquiry.date)}
                            </span>
                            <span className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A48D98]">
                              <span>{inquiry.phone || inquiry.email || "No contact details"}</span>
                              <span>{formatInquiryDate(receivedRaw(inquiry))}</span>
                            </span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </Panel>
      </Reveal>

      <Modal
        open={Boolean(selectedInquiry)}
        onClose={() => setSelectedId(null)}
        title={selectedInquiry ? `Inquiry from ${selectedInquiry.name}` : "Inquiry details"}
        description={selectedInquiry ? `${selectedInquiry.event || "Event inquiry"} · ${formatInquiryDate(selectedInquiry.date)}` : ""}
        size="lg"
        footer={
          selectedInquiry && (
            <>
              <Button variant="danger" onClick={rejectInquiry} disabled={hasConfirmedBooking}>
                {isPreviewInquiry(selectedInquiry) ? "Preview reject" : "Reject inquiry"}
              </Button>
              <div className="ml-auto flex flex-wrap gap-2">
                <Button variant="secondary" onClick={acceptInquiry} disabled={hasConfirmedBooking}>
                  <CheckCircle2 size={15} />
                  {isPreviewInquiry(selectedInquiry)
                    ? "Preview accept"
                    : hasConfirmedBooking
                      ? "Booking confirmed"
                      : "Accept & confirm booking"}
                </Button>
                <Button type="submit" form="inquiry-reply-form" disabled={!reply.trim()}>
                  <Send size={15} />
                  {isPreviewInquiry(selectedInquiry) ? "Save preview note" : "Save reply"}
                </Button>
              </div>
            </>
          )
        }
      >
        {selectedInquiry && (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-xl bg-[#FFF8FA] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={selectedInquiry.name} size="lg" />
                <div>
                  <h3 className="text-[16px] font-bold text-[#4A3340]">{selectedInquiry.name}</h3>
                  <p className="mt-1 text-[12px] text-[#957D89]">Received {formatInquiryDate(receivedRaw(selectedInquiry))}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isPreviewInquiry(selectedInquiry) && <Badge tone="gray">Preview</Badge>}
                <Badge tone={statusTones[displayStatus(selectedInquiry.status)]}>{displayStatus(selectedInquiry.status)}</Badge>
              </div>
            </div>

            {isPreviewInquiry(selectedInquiry) && (
              <p className="rounded-xl border border-[#F0D8E2] bg-[#FFF8FA] p-3 text-[12px] leading-5 text-[#795B68]">
                This preview uses fictional contact details. Its actions are simulated and are not saved to your real inbox.
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { icon: Users, label: "Guests", value: selectedInquiry.guests || "Not shared" },
                { icon: IndianRupee, label: "Budget", value: Number(selectedInquiry.budget) > 0 ? formatCurrency(selectedInquiry.budget) : "Not shared" },
                { icon: MapPin, label: "Location", value: selectedInquiry.city || "Not shared" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-[#F0E3E9] p-3">
                  <item.icon size={15} className="text-[#D4145A]" />
                  <p className="mt-2 text-[10px] uppercase tracking-wide text-[#A28B96]">{item.label}</p>
                  <p className="mt-1 text-[12px] font-semibold leading-5 text-[#5B4350]">{item.value}</p>
                </div>
              ))}
            </div>

            <Field
              label="Event date"
              required={!isPreviewInquiry(selectedInquiry)}
              hint={
                isPreviewInquiry(selectedInquiry)
                  ? "This date belongs to the preview and is not saved."
                  : "A specific date is needed before this inquiry can become a confirmed booking."
              }
            >
              <input
                className={inputClass}
                type="date"
                min={todayKey()}
                value={dateKey(selectedInquiry.date)}
                onChange={(event) => {
                  const date = event.target.value || "Flexible";
                  if (isPreviewInquiry(selectedInquiry)) {
                    setPreviewInquiry((current) => ({ ...current, date }));
                    return;
                  }
                  updateWorkspace((current) => ({
                    ...current,
                    inquiries: current.inquiries.map((inquiry) =>
                      inquiry.id === selectedInquiry.id ? { ...inquiry, date } : inquiry,
                    ),
                  }));
                }}
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              {selectedInquiry.phone && (
                <a
                  href={`tel:${selectedInquiry.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-2 rounded-xl bg-[#F8F3F6] px-3 py-2.5 text-[12px] font-medium text-[#6B515D] hover:bg-[#F3E9EF]"
                >
                  <Phone size={14} className="text-[#D4145A]" />
                  {selectedInquiry.phone}
                </a>
              )}
              {selectedInquiry.email && (
                <a
                  href={`mailto:${selectedInquiry.email}`}
                  className="flex items-center gap-2 rounded-xl bg-[#F8F3F6] px-3 py-2.5 text-[12px] font-medium text-[#6B515D] hover:bg-[#F3E9EF]"
                >
                  <Mail size={14} className="text-[#D4145A]" />
                  {selectedInquiry.email}
                </a>
              )}
            </div>

            <div>
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-[#9C8490]">Customer message</p>
              <div className="rounded-xl bg-[#FFF4F8] p-4 text-[13px] leading-6 text-[#755B68]">
                {selectedInquiry.message || "No message included."}
              </div>
            </div>

            {(selectedInquiry.replies || []).length > 0 && (
              <div>
                <p className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-[#9C8490]">Saved replies</p>
                <div className="space-y-3">
                  {selectedInquiry.replies.map((item, index) => (
                    <div key={`${item.at}-${index}`} className="ml-auto max-w-[90%] rounded-xl bg-[#F4EFF2] p-4">
                      <p className="text-[13px] leading-6 text-[#6B525E]">{item.message}</p>
                      <p className="mt-2 text-right text-[10px] text-[#A08A95]">You · {formatInquiryDate(item.at)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <form id="inquiry-reply-form" onSubmit={sendReply}>
              <Field
                label="Reply notes"
                hint={
                  isPreviewInquiry(selectedInquiry)
                    ? "Saved only to this preview; no customer message is sent."
                    : "Saved to this browser only; customer messaging is not connected yet."
                }
              >
                <textarea
                  className={`${inputClass} h-28 resize-y py-3`}
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Add a note about the next step for this customer..."
                />
              </Field>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}