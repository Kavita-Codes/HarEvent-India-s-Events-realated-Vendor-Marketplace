import { useMemo, useState } from "react";
import {
  Archive,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Download,
  IndianRupee,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  Users,
} from "lucide-react";
import { Reveal } from "../MainAnimation";
import { formatCurrency } from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Avatar, Badge, Button, EmptyState, Field, inputClass, MetricCard, Modal, PageHeader, Panel, SearchInput, SectionHeading, Tabs } from "./VendorUI";

const statusTones = { New: "pink", Responded: "blue", Booked: "green", Archived: "gray" };
const filters = ["All", "New", "Responded", "Booked", "Archived"];

export default function Inquiries() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const [activeFilter, setActiveFilter] = useState("New");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [reply, setReply] = useState("");
  const selectedInquiry = workspace.inquiries.find((inquiry) => inquiry.id === selectedId);

  const counts = useMemo(() => Object.fromEntries(filters.map((filter) => [filter, filter === "All" ? workspace.inquiries.length : workspace.inquiries.filter((inquiry) => inquiry.status === filter).length])), [workspace.inquiries]);
  const filteredInquiries = useMemo(() => workspace.inquiries.filter((inquiry) => {
    const matchesFilter = activeFilter === "All" || inquiry.status === activeFilter;
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || [inquiry.name, inquiry.event, inquiry.city, inquiry.email].some((value) => value?.toLowerCase().includes(term));
    return matchesFilter && matchesQuery;
  }), [workspace.inquiries, activeFilter, query]);

  function openInquiry(inquiry) {
    setSelectedId(inquiry.id);
    setReply("");
  }

  function updateInquiry(id, updater) {
    updateWorkspace((current) => ({ ...current, inquiries: current.inquiries.map((inquiry) => inquiry.id === id ? updater(inquiry) : inquiry) }));
  }

  function sendReply(event) {
    event.preventDefault();
    const message = reply.trim();
    if (!message || !selectedInquiry) return;

    updateInquiry(selectedInquiry.id, (inquiry) => ({
      ...inquiry,
      status: inquiry.status === "New" ? "Responded" : inquiry.status,
      replies: [...inquiry.replies, { message, at: "Just now" }],
    }));
    setReply("");
    notify("Your reply has been saved to this inquiry.");
  }

  function markBooked() {
    if (!selectedInquiry) return;
    updateInquiry(selectedInquiry.id, (inquiry) => ({ ...inquiry, status: "Booked" }));
    notify(`${selectedInquiry.name}'s inquiry is now marked as booked.`);
  }

  function archiveInquiry() {
    if (!selectedInquiry) return;
    updateInquiry(selectedInquiry.id, (inquiry) => ({ ...inquiry, status: "Archived" }));
    setSelectedId(null);
    notify("Inquiry moved to the archive.");
  }

  function exportInquiries() {
    const rows = [["Customer", "Event", "Event date", "City", "Guests", "Budget", "Status", "Email"], ...filteredInquiries.map((inquiry) => [inquiry.name, inquiry.event, inquiry.date, inquiry.city, inquiry.guests, inquiry.budget, inquiry.status, inquiry.email])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "harevent-vendor-inquiries.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Inquiry report exported as CSV.");
  }

  const newCount = counts.New || 0;
  const respondedCount = counts.Responded || 0;
  const bookedCount = counts.Booked || 0;

  return (
    <div>
      <PageHeader
        eyebrow="Lead management"
        title="Connections & Inquiries"
        description="Respond to customer requests, qualify opportunities, and move conversations toward confirmed bookings."
        actions={<Button variant="secondary" onClick={exportInquiries}><Download size={15} /> Export CSV</Button>}
      />

      <Reveal>
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard icon={MessageSquare} label="New inquiries" value={newCount} detail="Waiting for your first response" tone="pink" />
          <MetricCard icon={MessageCircle} label="In conversation" value={respondedCount} detail="Keep the momentum going" tone="blue" />
          <MetricCard icon={CheckCircle2} label="Booked" value={bookedCount} detail="Confirmed customer events" tone="green" />
          <MetricCard icon={IndianRupee} label="Pipeline value" value={formatCurrency(workspace.inquiries.filter((inquiry) => inquiry.status !== "Archived").reduce((total, inquiry) => total + Number(inquiry.budget || 0), 0))} detail="Across active inquiries" tone="orange" />
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <Panel>
          <SectionHeading title="Inquiry inbox" description="New requests are highlighted so you can respond first." action={<Badge tone="pink">{workspace.inquiries.length} total connections</Badge>} />
          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <Tabs tabs={filters.map((filter) => ({ value: filter, label: filter, count: counts[filter] }))} active={activeFilter} onChange={setActiveFilter} />
              <SearchInput value={query} onChange={setQuery} placeholder="Search name, event, or city" className="lg:w-[280px]" />
            </div>

            {filteredInquiries.length === 0 ? (
              <EmptyState title="No inquiries found" description={query ? "Try a different search term or switch to another status filter." : "New customer requests will appear here."} action={<Button variant="secondary" size="sm" onClick={() => { setQuery(""); setActiveFilter("All"); }}>Show all inquiries</Button>} />
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[860px] border-collapse text-left">
                    <thead><tr className="border-b border-[#F0E4EA] text-[10px] font-bold uppercase tracking-[0.1em] text-[#A38D98]"><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Event details</th><th className="px-3 py-3">Budget</th><th className="px-3 py-3">Received</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Action</th></tr></thead>
                    <tbody className="divide-y divide-[#F4EAEF]">
                      {filteredInquiries.map((inquiry) => <tr key={inquiry.id} className="group transition hover:bg-[#FFFCFD]"><td className="px-3 py-4"><div className="flex items-center gap-3"><Avatar name={inquiry.name} size="sm" /><div><p className="text-[13px] font-semibold text-[#4E3744]">{inquiry.name}</p><p className="mt-0.5 text-[11px] text-[#A08A95]">{inquiry.city}</p></div></div></td><td className="px-3 py-4"><p className="text-[13px] font-medium text-[#5C4551]">{inquiry.event}</p><p className="mt-1 text-[11px] text-[#A08A95]">{inquiry.date} · {inquiry.guests} guests</p></td><td className="px-3 py-4 text-[13px] font-bold text-[#D4145A]">{formatCurrency(inquiry.budget)}</td><td className="px-3 py-4 text-[12px] text-[#927A86]">{inquiry.received}</td><td className="px-3 py-4"><Badge tone={statusTones[inquiry.status]}>{inquiry.status}</Badge></td><td className="px-3 py-4 text-right"><Button variant={inquiry.status === "New" ? "primary" : "secondary"} size="sm" onClick={() => openInquiry(inquiry)}>{inquiry.status === "New" ? "Respond" : "View"}<ArrowRight size={13} /></Button></td></tr>)}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-3 lg:hidden">
                  {filteredInquiries.map((inquiry) => <button key={inquiry.id} type="button" onClick={() => openInquiry(inquiry)} className="w-full rounded-2xl border border-[#F0E2E9] bg-[#FFFCFD] p-4 text-left transition hover:border-[#E7C2D1] hover:bg-white"><div className="flex items-start gap-3"><Avatar name={inquiry.name} size="sm" /><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="truncate text-[13px] font-semibold text-[#4E3744]">{inquiry.name}</p><Badge tone={statusTones[inquiry.status]}>{inquiry.status}</Badge></div><p className="mt-1 text-[12px] text-[#8F7783]">{inquiry.event}</p><div className="mt-3 flex items-center justify-between"><span className="text-[12px] font-bold text-[#D4145A]">{formatCurrency(inquiry.budget)}</span><span className="text-[11px] text-[#A48D98]">{inquiry.received}</span></div></div></div></button>)}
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
        description={selectedInquiry ? `${selectedInquiry.event} · ${selectedInquiry.date}` : ""}
        size="lg"
        footer={
          selectedInquiry && (
            <>
              <Button variant="ghost" onClick={archiveInquiry}><Archive size={15} /> Archive</Button>
              <div className="ml-auto flex flex-wrap gap-2">
                {selectedInquiry.status !== "Booked" && <Button variant="secondary" onClick={markBooked}><CheckCircle2 size={15} /> Mark booked</Button>}
                <Button type="submit" form="inquiry-reply-form" disabled={!reply.trim()}><Send size={15} /> Send reply</Button>
              </div>
            </>
          )
        }
      >
        {selectedInquiry && (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-2xl bg-[#FFF8FA] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3"><Avatar name={selectedInquiry.name} size="lg" /><div><h3 className="text-[16px] font-bold text-[#4A3340]">{selectedInquiry.name}</h3><p className="mt-1 text-[12px] text-[#957D89]">Received {selectedInquiry.received}</p></div></div>
              <Badge tone={statusTones[selectedInquiry.status]}>{selectedInquiry.status}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[{ icon: CalendarDays, label: "Event date", value: selectedInquiry.date }, { icon: Users, label: "Guests", value: selectedInquiry.guests }, { icon: IndianRupee, label: "Budget", value: formatCurrency(selectedInquiry.budget) }, { icon: MapPin, label: "Location", value: selectedInquiry.city }].map((item) => <div key={item.label} className="rounded-xl border border-[#F0E3E9] p-3"><item.icon size={15} className="text-[#D4145A]" /><p className="mt-2 text-[10px] uppercase tracking-wide text-[#A28B96]">{item.label}</p><p className="mt-1 text-[12px] font-semibold leading-5 text-[#5B4350]">{item.value}</p></div>)}
            </div>

            <div className="grid gap-3 sm:grid-cols-2"><a href={`tel:${selectedInquiry.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 rounded-xl bg-[#F8F3F6] px-3 py-2.5 text-[12px] font-medium text-[#6B515D] hover:bg-[#F3E9EF]"><Phone size={14} className="text-[#D4145A]" />{selectedInquiry.phone}</a><a href={`mailto:${selectedInquiry.email}`} className="flex items-center gap-2 rounded-xl bg-[#F8F3F6] px-3 py-2.5 text-[12px] font-medium text-[#6B515D] hover:bg-[#F3E9EF]"><Mail size={14} className="text-[#D4145A]" />{selectedInquiry.email}</a></div>

            <div><p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-[#9C8490]">Customer message</p><div className="rounded-2xl rounded-tl-md bg-[#FFF4F8] p-4 text-[13px] leading-6 text-[#755B68]">{selectedInquiry.message}</div></div>

            {selectedInquiry.replies.length > 0 && <div><p className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-[#9C8490]">Conversation</p><div className="space-y-3">{selectedInquiry.replies.map((item, index) => <div key={`${item.at}-${index}`} className="ml-auto max-w-[90%] rounded-2xl rounded-tr-md bg-[#F4EFF2] p-4"><p className="text-[13px] leading-6 text-[#6B525E]">{item.message}</p><p className="mt-2 text-right text-[10px] text-[#A08A95]">You · {item.at}</p></div>)}</div></div>}

            <form id="inquiry-reply-form" onSubmit={sendReply}>
              <Field label="Your reply" hint="Ask for any missing details and share the next step."><textarea className={`${inputClass} h-28 resize-y py-3`} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Thank you for reaching out. I would love to help with your event..." /></Field>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
