import { useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Crown,
  Download,
  FileText,
  Gem,
  Phone,
} from "lucide-react";
import { formatDate, membershipPlans } from "./vendorDashboardData";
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
  Tabs,
} from "./VendorUI";

const comparisonRows = [
  { label: "Business listing", values: ["Basic listing", "Personalized webpage", "Personalized webpage"] },
  { label: "Portfolio capacity", values: ["5 photos", "10 photo albums", "50 photo albums"] },
  { label: "Business video", values: ["1 video", "—", "—"] },
  { label: "Customer inquiries", values: ["3 per month", "50 per year", "Unlimited per year"] },
  { label: "Search visibility", values: ["Standard", "Priority", "Premium city and state placement"] },
  { label: "Digital / price brochures", values: ["—", "Up to 5", "Up to 5"] },
  { label: "Blog feature", values: ["—", "1 per year", "Up to 5 per year"] },
  { label: "WhatsApp", values: ["—", "Contact details", "Contact details and inquiry option"] },
  { label: "Mobile number on profile", values: ["—", "—", "Included"] },
  { label: "Social media channels", values: ["—", "—", "Included"] },
  { label: "Business service packages", values: ["—", "Included", "Included"] },
  { label: "Profile optimization", values: ["—", "Guidance", "HarEvent team"] },
  { label: "Direct customer contact", values: ["—", "Included", "Included"] },
  { label: "Analytics dashboard", values: ["—", "—", "Included"] },
  { label: "Support", values: ["Email and call", "—", "Direct HarEvent support"] },
  { label: "HarEvent Kit", values: ["—", "—", "Included"] },
  { label: "Business website", values: ["—", "—", "Included"] },
  { label: "Trust Brand Stamp", values: ["—", "—", "Included"] },
];

const planPresentation = {
  Basic: {
    card: "border-[#E1DADF] !bg-[linear-gradient(180deg,#FFFFFF_0%,#FBF9FA_100%)] shadow-[0_12px_32px_rgba(61,45,53,0.05)]",
    header: "border-[#E8E1E5] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8F5F7_100%)]",
    accent: "bg-[#C8BEC4]",
    eyebrow: "text-[#8B7A83]",
    title: "text-[#352630]",
    description: "text-[#7D6A74]",
    badge: "",
    badgeLabel: "",
    icon: null,
    iconColor: "",
    bestFor: "border-[#E6DEE2] bg-white/80",
    bestForLabel: "text-[#9A8892]",
    bestForText: "text-[#6D5663]",
    divider: "bg-[#EEE7EB]",
    footerBorder: "border-[#EEE7EB]",
    groupTitle: "text-[#59414D]",
    feature: "text-[#735A67]",
    check: "bg-[#EFF4F0] text-[#4D8463]",
    price: "text-[#806673]",
    button: "border border-[#DCD1D7] bg-white text-[#604B56] shadow-none hover:border-[#C51253]/35 hover:bg-[#FFF9FB] hover:text-[#C51253]",
  },
  Gold: {
    card: "border-[#C68A24] !bg-[linear-gradient(160deg,#F6D477_0%,#E8AC3C_48%,#D59024_100%)] shadow-[0_18px_40px_rgba(151,91,10,0.18)]",
    header: "border-[#D29B32] bg-[linear-gradient(135deg,#F9DB87_0%,#EDB648_100%)]",
    accent: "bg-[linear-gradient(90deg,#FFF0AE,#B96F0B)]",
    eyebrow: "text-[#754008]",
    title: "text-[#3E2508]",
    description: "text-[#604014]",
    badge: "",
    badgeLabel: "",
    icon: Crown,
    iconColor: "text-[#7A450D]",
    bestFor: "border-[#B97B1B]/45 bg-[#FFF5D2]/35",
    bestForLabel: "text-[#7C4B13]",
    bestForText: "text-[#4F3110]",
    divider: "bg-[#A96B16]/25",
    footerBorder: "border-[#A96B16]/25",
    groupTitle: "text-[#55320D]",
    feature: "text-[#5B3A13]",
    check: "bg-[#7C4B13]/10 text-[#5B3207]",
    price: "text-[#684314]",
    button: "bg-[#5B3005] text-[#FFF3D0] shadow-[0_8px_18px_rgba(91,48,5,0.2)] hover:bg-[#472305]",
  },
  Platinum: {
    card: "border-[#9D1733] !bg-[linear-gradient(160deg,#A91B3A_0%,#86132D_55%,#6E1026_100%)] shadow-[0_20px_44px_rgba(126,15,38,0.22)]",
    header: "border-[#96152F] bg-[linear-gradient(135deg,#B42142_0%,#8E132E_100%)]",
    accent: "bg-[linear-gradient(90deg,#FFC0A3,#FFE7C7)]",
    eyebrow: "text-[#FFD9D5]",
    title: "text-white",
    description: "text-[#F8DDE0]",
    badge: "bg-[#FFF8F2] text-[#9B1834] ring-white/70 shadow-sm",
    badgeLabel: "Premium",
    icon: Gem,
    iconColor: "text-[#FFE9D5]",
    bestFor: "border-white/15 bg-white/10",
    bestForLabel: "text-[#F5C5CC]",
    bestForText: "text-[#FFF0F0]",
    divider: "bg-white/15",
    footerBorder: "border-white/15",
    groupTitle: "text-[#FFE9E4]",
    feature: "text-[#FBE5E7]",
    check: "bg-white/15 text-[#FFE2CD]",
    price: "text-[#F8D8DC]",
    button: "bg-[#FFF8F2] text-[#941A34] shadow-[0_8px_18px_rgba(74,4,20,0.18)] hover:bg-white",
  },
};

export default function Membership() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const [activeTab, setActiveTab] = useState("plans");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [requestNotes, setRequestNotes] = useState("");
  const currentPlan = membershipPlans.find((plan) => plan.id === workspace.membership);

  function openRequest(plan) {
    setSelectedPlan(plan);
    setRequestNotes("");
  }

  function submitRequest(event) {
    event.preventDefault();
    if (!selectedPlan) return;

    const request = {
      id: `plan-request-${Date.now()}`,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      businessName: workspace.profile.businessName || workspace.profile.fullName || "",
      email: workspace.profile.email || "",
      phone: workspace.profile.phone || "",
      notes: requestNotes.trim(),
      requestedAt: new Date().toISOString(),
      status: "Requested",
    };

    updateWorkspace((current) => ({
      ...current,
      planRequests: [request, ...current.planRequests],
    }));
    setSelectedPlan(null);
    setActiveTab("requests");
    notify(`${selectedPlan.name} plan request saved. Contact the HarEvent partner team to complete activation.`);
  }

  function downloadRequest(request) {
    const content = [
      "HarEvent Membership Request",
      "---------------------------",
      `Plan: ${request.planName}`,
      `Business: ${request.businessName || "Not added"}`,
      `Email: ${request.email || "Not added"}`,
      `Phone: ${request.phone || "Not added"}`,
      `Requested: ${formatDate(request.requestedAt)}`,
      `Status: ${request.status}`,
      request.notes ? `Notes: ${request.notes}` : "",
      "",
      "This is a locally saved request summary, not an invoice or payment receipt.",
    ]
      .filter(Boolean)
      .join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `harevent-${request.planName.toLowerCase()}-plan-request.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Plan request summary downloaded.");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Membership"
        title="Membership & Plan"
        description="Choose the right package to grow your business, increase visibility, and connect with more customers on HarEvent."
        actions={
          <Button variant="secondary" onClick={() => { window.location.href = "tel:+919174304477"; }}>
            <Phone size={15} /> Talk to our partner team
          </Button>
        }
      />

      <Panel className="mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A08A96]">
            Your membership
          </p>
          <h2 className="mt-1.5 text-[18px] font-semibold text-[#3D2D35]">
            {currentPlan ? `${currentPlan.name} membership` : "No active plan selected"}
          </h2>
          <p className="mt-1.5 text-[13px] leading-6 text-[#8D7683]">
            {currentPlan
              ? "Your active membership is managed by the HarEvent partner team."
              : "Compare the packages below and send a request. Pricing and activation are confirmed by our partner team."}
          </p>
        </div>
        <Badge tone={currentPlan ? "green" : "gray"}>
          {currentPlan ? <CheckCircle2 size={12} /> : null}
          {currentPlan ? "Active membership" : "Plan selection required"}
        </Badge>
      </Panel>

      <Tabs
        tabs={[
          { value: "plans", label: "Available plans" },
          { value: "compare", label: "Compare features" },
          { value: "requests", label: "Plan requests", count: workspace.planRequests.length },
        ]}
        active={activeTab}
        onChange={setActiveTab}
        className="mb-6 w-full sm:w-auto"
      />

      {activeTab === "plans" && (
        <div className="grid items-stretch gap-5 lg:grid-cols-3">
          {membershipPlans.map((plan) => {
            const isCurrent = currentPlan?.id === plan.id;
            const isRequested = workspace.planRequests.some(
              (request) => request.planId === plan.id && request.status === "Requested",
            );
            const presentation = planPresentation[plan.id] || planPresentation.Basic;
            const PlanIcon = presentation.icon;

            return (
              <div
                key={plan.id}
                className={`relative h-full ${plan.featured ? "lg:-translate-y-2" : ""}`}
              >
                {plan.featured && (
                  <span className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E4B654] bg-[#5B3005] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFF3D0] shadow-[0_6px_16px_rgba(91,48,5,0.2)]">
                    Recommended
                  </span>
                )}

                <Panel className={`relative flex h-full flex-col overflow-hidden ${presentation.card}`}>
                  <div className={`relative border-b px-6 pb-6 pt-6 ${presentation.header}`}>
                    <div className={`absolute inset-x-0 top-0 h-1 ${presentation.accent}`} />
                    <div className="flex min-h-7 items-center justify-between gap-3">
                      <p className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${presentation.eyebrow}`}>
                        {plan.eyebrow}
                      </p>
                      {presentation.badgeLabel && (
                        <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.06em] ring-1 ring-inset ${presentation.badge}`}>
                          {presentation.badgeLabel}
                        </span>
                      )}
                    </div>
                    <div className="mt-5 flex items-center gap-2.5">
                      {PlanIcon && <PlanIcon size={23} strokeWidth={1.8} className={presentation.iconColor} aria-hidden="true" />}
                      <h3 className={`font-playfair text-[27px] font-bold ${presentation.title}`}>
                        {plan.name} Package
                      </h3>
                    </div>
                    <p className={`mt-3 min-h-[72px] text-[13px] leading-6 ${presentation.description}`}>
                      {plan.description}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className={`rounded-xl border px-4 py-3 ${presentation.bestFor}`}>
                      <p className={`text-[10px] font-semibold uppercase tracking-[0.1em] ${presentation.bestForLabel}`}>Best for</p>
                      <p className={`mt-1 text-[12px] leading-5 ${presentation.bestForText}`}>{plan.bestFor}</p>
                    </div>

                    <div className={`my-6 h-px ${presentation.divider}`} />

                    <div className="flex-1 space-y-5">
                      {plan.groups.map((group) => (
                        <div key={group.title}>
                          <h4 className={`text-[11px] font-semibold uppercase tracking-[0.1em] ${presentation.groupTitle}`}>
                            {group.title}
                          </h4>
                          <ul className="mt-3 space-y-2.5">
                            {group.features.map((feature) => (
                              <li key={feature} className={`flex items-start gap-2.5 text-[13px] leading-5 ${presentation.feature}`}>
                                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${presentation.check}`}>
                                  <Check size={10} strokeWidth={3} />
                                </span>
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <div className={`mt-7 border-t pt-5 ${presentation.footerBorder}`}>
                      <p className={`text-[12px] font-medium ${presentation.price}`}>Plan pricing on request</p>
                      <Button
                        variant={isCurrent ? "secondary" : "primary"}
                        size="lg"
                        className={`mt-3 w-full ${!isCurrent && !isRequested ? presentation.button : ""}`}
                        disabled={isCurrent || isRequested}
                        onClick={() => openRequest(plan)}
                      >
                        {isCurrent ? (
                          <><CheckCircle2 size={15} /> Your current plan</>
                        ) : isRequested ? (
                          <><Check size={15} /> Request saved</>
                        ) : (
                          <>Request {plan.name} <ArrowRight size={15} /></>
                        )}
                      </Button>
                    </div>
                  </div>
                </Panel>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "compare" && (
        <Panel className="overflow-hidden">
          <SectionHeading
            title="Compare package benefits"
            description="Use this overview to choose the right level of visibility, customer access, and support."
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EFE3E9] bg-[#FCF9FA]">
                  <th className="px-5 py-4 text-[12px] font-semibold text-[#6E5361] sm:px-6">Feature</th>
                  {membershipPlans.map((plan) => (
                    <th key={plan.id} className="px-5 py-4 text-[13px] font-semibold text-[#4A3541]">{plan.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E9EE]">
                {comparisonRows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-5 py-3.5 text-[12px] font-medium text-[#806673] sm:px-6">{row.label}</th>
                    {row.values.map((value, index) => (
                      <td key={`${row.label}-${membershipPlans[index].id}`} className={`px-5 py-3.5 text-[12px] ${value === "—" ? "text-[#B7A5AF]" : "text-[#59414D]"}`}>
                        {value === "—" ? "—" : <span className="flex items-start gap-2"><Check size={13} className="mt-0.5 shrink-0 text-[#238B52]" />{value}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {activeTab === "requests" && (
        <Panel>
          <SectionHeading
            title="Your plan requests"
            description="Requests are stored on this device until partner-team activation is connected."
          />
          {workspace.planRequests.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No plan requests yet"
              description="Choose a package and send a request when you are ready to grow your HarEvent presence."
              action={<Button size="sm" onClick={() => setActiveTab("plans")}>View available plans</Button>}
            />
          ) : (
            <div className="divide-y divide-[#F3E9EE]">
              {workspace.planRequests.map((request) => (
                <div key={request.id} className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[14px] font-semibold text-[#4A3541]">{request.planName} Package</p>
                      <Badge tone="orange">{request.status}</Badge>
                    </div>
                    <p className="mt-1 text-[12px] text-[#9A8590]">Requested {formatDate(request.requestedAt)}</p>
                    {request.notes && <p className="mt-2 max-w-2xl text-[12px] leading-5 text-[#806673]">{request.notes}</p>}
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => downloadRequest(request)}>
                    <Download size={14} /> Download summary
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      )}

      <Panel className="mt-6 flex flex-col gap-4 bg-[#FFF9F5] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h3 className="text-[14px] font-semibold text-[#503944]">Need help choosing?</h3>
          <p className="mt-1.5 text-[12px] leading-5 text-[#927986]">Our partner team can help compare visibility, inquiry limits, media capacity, and support.</p>
        </div>
        <a href="tel:+919174304477" className="inline-flex shrink-0 items-center gap-2 text-[13px] font-semibold text-[#B84A16] hover:underline">
          <Phone size={14} /> +91 917430 4477
        </a>
      </Panel>

      <Modal
        open={Boolean(selectedPlan)}
        onClose={() => setSelectedPlan(null)}
        title={`Request ${selectedPlan?.name || ""} membership`}
        description="Save your request on this device, then contact our partner team for pricing and activation. No payment is collected here."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedPlan(null)}>Cancel</Button>
            <Button type="submit" form="membership-request-form">Submit request <ArrowRight size={15} /></Button>
          </>
        }
      >
        {selectedPlan && (
          <form id="membership-request-form" onSubmit={submitRequest} className="space-y-5">
            <div className="rounded-xl border border-[#EFE1D7] bg-[#FFF9F5] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B84A16]">{selectedPlan.eyebrow}</p>
              <h3 className="mt-1 text-[18px] font-semibold text-[#4A3541]">{selectedPlan.name} Package</h3>
              <ul className="mt-3 space-y-2">
                {selectedPlan.groups.flatMap((group) => group.features).slice(0, 4).map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[12px] leading-5 text-[#735A67]"><Check size={13} className="mt-0.5 shrink-0 text-[#238B52]" />{feature}</li>
                ))}
              </ul>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#F8F3F6] p-4"><p className="text-[10px] uppercase tracking-wide text-[#A08A96]">Business</p><p className="mt-1 text-[13px] font-medium text-[#5B4350]">{workspace.profile.businessName || "Not added"}</p></div>
              <div className="rounded-xl bg-[#F8F3F6] p-4"><p className="text-[10px] uppercase tracking-wide text-[#A08A96]">Contact</p><p className="mt-1 text-[13px] font-medium text-[#5B4350]">{workspace.profile.phone || workspace.profile.email || "Not added"}</p></div>
            </div>
            <Field label="Notes for the partner team" hint="Optional · Mention your city, goals, or preferred contact time.">
              <textarea className={`${inputClass} h-28 resize-y py-3`} value={requestNotes} onChange={(event) => setRequestNotes(event.target.value)} maxLength={500} placeholder="Tell us what you would like to achieve with this plan..." />
            </Field>
          </form>
        )}
      </Modal>
    </div>
  );
}
