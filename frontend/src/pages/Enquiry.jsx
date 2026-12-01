import { useState } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, MessageCircle, Send, ShieldCheck, UserRound } from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import SearchableSelect from "../components/SearchableSelect";
import { slugifyBusinessName } from "../components/vendor/vendorDashboardData";
import { createWorkspaceRecordId, saveVendorInquiry, usePublicVendorWorkspace } from "../components/vendor/vendorDashboardStore";

function Enquiry() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const workspace = usePublicVendorWorkspace();
  const returnTo = location.state?.returnTo;
  const vendor = searchParams.get("vendor") || "Event Professional";
  const category = searchParams.get("category") || "Vendor";
  const eventName = searchParams.get("event");
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    date: "",
    guests: "",
    budget: "",
    message: "",
  });
  const canDeliverToWorkspace =
    workspace.profile.slug === slugifyBusinessName(vendor) &&
    Boolean(workspace.profile.businessName);

  function handleSubmit(event) {
    event.preventDefault();
    if (!canDeliverToWorkspace) {
      setFeedback("This vendor listing is not connected to an inquiry inbox yet.");
      return;
    }

    const createdAt = new Date().toISOString();
    try {
      saveVendorInquiry({
        id: createWorkspaceRecordId("enquiry"),
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        event: eventName || category,
        date: form.date,
        guests: form.guests || "Not specified",
        budget: Number(form.budget) || 0,
        city: "",
        message: form.message.trim(),
        status: "New",
        received: "Just now",
        createdAt,
        receivedAt: createdAt,
        replies: [],
        source: "Marketplace inquiry",
      });
      setFeedback("");
      setSubmitted(true);
    } catch (error) {
      console.error("Could not save the marketplace inquiry.", error);
      setFeedback("Your inquiry could not be saved. Please try again.");
    }
  }

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setFeedback("");
  }

  function closeInquiry() {
    if (
      typeof returnTo === "string" &&
      returnTo.startsWith("/") &&
      !returnTo.startsWith("//")
    ) {
      navigate(-1);
      return;
    }

    navigate("/vendor-categories", { replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF8FA] px-4 py-4 sm:px-6 sm:py-6">
      <div className="w-full max-w-lg">
        <button type="button" onClick={closeInquiry} className="mb-3 inline-flex items-center gap-2 text-[14px] font-medium text-[#78646E] hover:text-[#D4145A]">
          <ArrowLeft size={16} /> Back to HarEvent
        </button>

        <div className="overflow-hidden rounded-2xl border border-[#F1DDE5] bg-white shadow-[0_12px_32px_rgba(89,32,55,0.08)]">
          <header className="flex items-start justify-between gap-4 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
            <div>
              <p className="text-[14px] font-bold uppercase tracking-[0.1em] text-[#D4145A]">
                {eventName ? `${eventName} booking · ` : "Direct inquiry · "}
                {category}
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#30232B] sm:text-2xl">
                {vendor}
              </h1>
              <p className="mt-1 text-[14px] leading-6 text-[#8A7580]">
                {eventName
                  ? `Share a few details so the ${vendor.toLowerCase()} can prepare a quote for your ${eventName.toLowerCase()}.`
                  : "Share a few details so the professional can understand your event."}
              </p>
            </div>
            <button type="button" onClick={closeInquiry} aria-label="Close inquiry" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F1F4] text-[#8A7580] transition hover:bg-[#FCE8F0] hover:text-[#D4145A]">
              <span aria-hidden="true" className="text-xl leading-none">×</span>
            </button>
          </header>

          {!canDeliverToWorkspace && !submitted && (
            <p className="mx-5 mb-3 rounded-lg border border-[#F2D7C1] bg-[#FFF8F1] px-3 py-2.5 text-[12px] leading-5 text-[#8D5A2E] sm:mx-6">
              This listing is not connected to a vendor inbox yet, so this form cannot deliver a request.
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 px-5 pb-5 sm:px-6 sm:pb-6">
            <label className="block text-[14px] font-semibold text-[#493640]">
              Your Full Name
              <span className="mt-1.5 flex h-10 items-center gap-2.5 rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                <UserRound size={15} className="shrink-0 text-[#D4145A]" />
                <input required autoComplete="name" value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="e.g. Priya Sharma" className="min-w-0 flex-1 bg-transparent text-[14px] font-normal outline-none placeholder:text-[#B3A3AA]" />
              </span>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-[14px] font-semibold text-[#493640]">
                Phone (WhatsApp)
                <span className="mt-1.5 flex h-10 items-center gap-2.5 rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                  <MessageCircle size={15} className="shrink-0 text-[#D4145A]" />
                  <input required type="tel" autoComplete="tel" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} placeholder="+91 98765 43210" className="min-w-0 flex-1 bg-transparent text-[14px] font-normal outline-none placeholder:text-[#B3A3AA]" />
                </span>
              </label>
              <label className="block text-[14px] font-semibold text-[#493640]">
                Event Date
                <span className="mt-1.5 flex h-10 items-center gap-2.5 rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 focus-within:border-[#D4145A]">
                  <CalendarDays size={15} className="shrink-0 text-[#D4145A]" />
                  <input required type="date" min={new Date().toISOString().split("T")[0]} value={form.date} onChange={(event) => updateField("date", event.target.value)} className="min-w-0 flex-1 bg-transparent text-[14px] font-normal text-[#493640] outline-none" />
                </span>
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-[14px] font-semibold text-[#493640]">
                Email (optional)
                <input type="email" autoComplete="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} placeholder="you@example.com" className="mt-1.5 h-10 w-full rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 text-[14px] font-normal outline-none focus:border-[#D4145A]" />
              </label>
              <label className="block text-[14px] font-semibold text-[#493640]">
                Expected guests
                <input type="number" min="1" value={form.guests} onChange={(event) => updateField("guests", event.target.value)} placeholder="e.g. 150" className="mt-1.5 h-10 w-full rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 text-[14px] font-normal outline-none focus:border-[#D4145A]" />
              </label>
              <label className="block text-[14px] font-semibold text-[#493640] sm:col-span-2">
                Approximate budget
                <SearchableSelect
                  value={form.budget}
                  onChange={(value) => updateField("budget", value)}
                  placeholder="Select a budget (optional)"
                  options={[
                    { value: "", label: "Select a budget (optional)" },
                    { value: "25000", label: "Under ₹25,000" },
                    { value: "75000", label: "₹25,000 – ₹1 lakh" },
                    { value: "200000", label: "₹1 lakh – ₹3 lakh" },
                    { value: "400000", label: "₹3 lakh – ₹5 lakh" },
                    { value: "500000", label: "₹5 lakh+" },
                  ]}
                  className="mt-1.5 h-10 rounded-lg border-[#EED5DF] bg-[#FFFAFC] text-[14px] font-normal focus:border-[#D4145A]"
                  ariaLabel="Approximate budget"
                />
              </label>
            </div>

            <label className="block text-[14px] font-semibold text-[#493640]">
              Event requirements
              <textarea required rows={3} value={form.message} onChange={(event) => updateField("message", event.target.value)} placeholder="Tell the vendor about your event, guest size, and specific wishes..." className="mt-1.5 w-full resize-y rounded-lg border border-[#EED5DF] bg-[#FFFAFC] px-3 py-2.5 text-[14px] font-normal leading-6 outline-none placeholder:text-[#B3A3AA] focus:border-[#D4145A]" />
            </label>

            <div className="flex items-start gap-2.5 rounded-lg border border-[#F8D7E2] bg-[#FFF0F5] px-3 py-2.5 text-[14px] leading-5 text-[#765865]">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#D4145A]" />
              <p>Your request is saved in the selected vendor’s inbox when this listing is connected.</p>
            </div>

            {feedback && <p role="status" className="rounded-lg bg-[#FFF0F5] px-3 py-2.5 text-[12px] text-[#A12B54]">{feedback}</p>}

            <button type="submit" disabled={!canDeliverToWorkspace || submitted} className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 py-3 text-[14px] font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-105 disabled:pointer-events-none disabled:opacity-50">
              <Send size={15} /> Submit Inquiry
            </button>
            {submitted && (
              <p role="status" className="flex items-center gap-2 rounded-xl bg-[#F0FAF3] px-4 py-3 text-[14px] leading-6 text-[#247A45]">
                <CheckCircle2 size={16} className="shrink-0" />
                Your inquiry was saved to the vendor inbox.
              </p>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}

export default Enquiry;
