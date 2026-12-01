import { useState } from "react";
import { ArrowRight, Check, CheckCircle2, Crown, Gem, Sparkles } from "lucide-react";
import { membershipPlans } from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Badge, Button, Field, inputClass, Modal, PageHeader, Panel } from "./VendorUI";

const planIcons = {
  Basic: Sparkles,
  Gold: Crown,
  Platinum: Gem,
};

const planStyles = {
  Basic: {
    card: "border-[#F1C9D8] border-t-[#D4145A] bg-[#FFFBFD] shadow-[0_14px_34px_-24px_rgba(212,20,90,0.3)]",
    header: "bg-gradient-to-br from-[#FFEAF2] via-[#FFF6F9] to-[#FFF1E9]",
    eyebrow: "text-[#B34B70]",
    title: "text-[#3D2D35]",
    description: "text-[#765A68]",
    accent: "text-[#D4145A]",
    iconFrame: "bg-white ring-[#F3C9D8]",
    button: "primary",
  },
  Gold: {
    card: "border-[#E77A76] border-t-[#FF7628] bg-white shadow-[0_22px_48px_-24px_rgba(212,20,90,0.4)] ring-1 ring-[#F7D9E1] lg:-translate-y-1",
    header: "bg-gradient-to-br from-[#D4145A] via-[#E83D53] to-[#F45B3D]",
    eyebrow: "text-white/80",
    title: "text-white",
    description: "text-white/90",
    accent: "text-white",
    iconFrame: "bg-white/15 ring-white/35",
    button: "primary",
  },
  Platinum: {
    card: "border-[#DDAFC1] border-t-[#8F174D] bg-[#FFFBFD] shadow-[0_14px_34px_-24px_rgba(143,23,77,0.34)]",
    header: "bg-gradient-to-br from-[#74113E] via-[#A61950] to-[#D83F48]",
    eyebrow: "text-white/80",
    title: "text-white",
    description: "text-white/90",
    accent: "text-white",
    iconFrame: "bg-white/15 ring-white/30",
    button: "primary",
  },
};

export default function Membership() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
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
    notify(`${selectedPlan.name} plan request saved on this device.`);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Membership"
        title="Packages"
        description="Choose a package that fits your business and the level of visibility you need."
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E9DCE3] bg-white px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A08A96]">
            Current membership
          </p>
          <p className="mt-1 text-[14px] font-semibold text-[#4A3541]">
            {currentPlan ? `${currentPlan.name} Package` : "No active package"}
          </p>
        </div>
        <Badge tone={currentPlan ? "green" : "gray"}>
          {currentPlan ? "Active" : "Choose a package"}
        </Badge>
      </div>

      <div className="grid items-stretch gap-5 lg:grid-cols-3">
        {membershipPlans.map((plan) => {
          const Icon = planIcons[plan.id] || Sparkles;
          const style = planStyles[plan.id] || planStyles.Basic;
          const isCurrent = currentPlan?.id === plan.id;
          const isRequested = workspace.planRequests.some(
            (request) => request.planId === plan.id && request.status === "Requested",
          );
          const features = plan.groups.flatMap((group) => group.features).slice(0, 5);

          return (
            <Panel
              key={plan.id}
              className={`group flex h-full flex-col overflow-hidden rounded-2xl border-t-4 transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_46px_-26px_rgba(78,55,68,0.32)] ${style.card} ${isCurrent ? "ring-2 ring-[#D4145A]/25" : ""}`}
            >
              <div className={`flex min-h-[218px] flex-col border-b border-[#E9DCE3] px-5 py-5 sm:px-6 ${style.header}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-sm ring-1 ${style.iconFrame} ${style.accent}`}>
                    <Icon size={20} />
                  </span>
                  {plan.featured && (
                    <span className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#D4145A] shadow-sm ring-1 ring-white/70">
                      Popular
                    </span>
                  )}
                </div>
                <p className={`mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] ${style.eyebrow}`}>
                  {plan.eyebrow}
                </p>
                <h2 className={`mt-1 font-playfair text-[25px] font-bold ${style.title}`}>
                  {plan.name}
                </h2>
                <p className={`mt-2 text-[12px] leading-5 ${style.description}`}>{plan.description}</p>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex flex-1 flex-col">
                  <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.12em] text-[#9B657C]">
                    Plan highlights
                  </p>
                  <ul className="space-y-3">
                    {features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-[12px] leading-5 text-[#705965]">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FFF0F5]">
                          <Check size={11} className="text-[#D4145A]" />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 rounded-xl border border-[#F3DCE5] bg-gradient-to-br from-[#FFF8FB] to-[#FFF2EA] p-4">
                  <p className="text-[11px] leading-5 text-[#88727E]">Pricing confirmed by our partner team</p>
                  <Button
                    variant={style.button}
                    className="mt-3 w-full shadow-sm"
                    disabled={isCurrent || isRequested}
                    onClick={() => openRequest(plan)}
                  >
                    {isCurrent ? (
                      <><CheckCircle2 size={15} /> Current package</>
                    ) : isRequested ? (
                      <><Check size={15} /> Request saved</>
                    ) : (
                      <>Request {plan.name} <ArrowRight size={15} /></>
                    )}
                  </Button>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>

      <Modal
        open={Boolean(selectedPlan)}
        onClose={() => setSelectedPlan(null)}
        title={`Request ${selectedPlan?.name || ""} package`}
        description="Your request will be saved in this browser. Pricing and activation are confirmed by the HarEvent partner team."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedPlan(null)}>Cancel</Button>
            <Button type="submit" form="membership-request-form">
              Submit request <ArrowRight size={15} />
            </Button>
          </>
        }
      >
        {selectedPlan && (
          <form id="membership-request-form" onSubmit={submitRequest} className="space-y-5">
            <div className="rounded-xl bg-[#F8F3F6] p-4">
              <p className="text-[14px] font-semibold text-[#4A3541]">{selectedPlan.name} Package</p>
              <p className="mt-1 text-[12px] text-[#806B77]">
                {workspace.profile.businessName || workspace.profile.fullName || "Add your business name in Manage Account"}
              </p>
              <p className="mt-1 text-[11px] text-[#9A8490]">
                {workspace.profile.email || workspace.profile.phone || "Add a contact method in Manage Account"}
              </p>
            </div>
            <Field label="Notes for the partner team" hint="Optional · Include your city or preferred contact time.">
              <textarea
                className={`${inputClass} h-28 resize-y py-3`}
                value={requestNotes}
                onChange={(event) => setRequestNotes(event.target.value)}
                maxLength={500}
                placeholder="What are you hoping to achieve with this package?"
              />
            </Field>
          </form>
        )}
      </Modal>
    </div>
  );
}
