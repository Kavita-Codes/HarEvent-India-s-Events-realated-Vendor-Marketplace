import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Eye,
  Megaphone,
  MousePointerClick,
  Pause,
  Play,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Reveal } from "../MainAnimation";
import SearchableSelect from "../SearchableSelect";
import { formatCurrency } from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Badge, Button, Field, inputClass, MetricCard, Modal, PageHeader, Panel, ProgressBar, SectionHeading } from "./VendorUI";

const emptyCampaign = () => ({
  name: "",
  placement: "Wedding category",
  budget: "",
  startDate: new Date().toISOString().slice(0, 10),
  endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
});

export default function AdManagement() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyCampaign);
  const [errors, setErrors] = useState({});

  const activeCampaigns = workspace.campaigns.filter((campaign) => campaign.status === "Active");
  const totalSpent = workspace.campaigns.reduce((total, campaign) => total + campaign.spent, 0);
  const totalImpressions = workspace.campaigns.reduce((total, campaign) => total + campaign.impressions, 0);
  const totalClicks = workspace.campaigns.reduce((total, campaign) => total + campaign.clicks, 0);
  const ctr = totalImpressions ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0.00";

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function createCampaign(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Enter a campaign name.";
    if (!Number(form.budget) || Number(form.budget) < 500) nextErrors.budget = "Minimum campaign budget is ₹500.";
    if (!form.startDate || !form.endDate) nextErrors.endDate = "Choose valid campaign dates.";
    else if (form.endDate < form.startDate) nextErrors.endDate = "End date must be after the start date.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    updateWorkspace((current) => ({
      ...current,
      campaigns: [{
        id: `campaign-${Date.now()}`,
        name: form.name.trim(),
        placement: form.placement,
        status: "Active",
        budget: Number(form.budget),
        spent: 0,
        impressions: 0,
        clicks: 0,
        startDate: form.startDate,
        endDate: form.endDate,
      }, ...current.campaigns],
    }));
    setCreateOpen(false);
    setForm(emptyCampaign());
    notify("Your campaign draft is active in this workspace.");
  }

  function toggleCampaign(id) {
    updateWorkspace((current) => ({ ...current, campaigns: current.campaigns.map((campaign) => campaign.id === id ? { ...campaign, status: campaign.status === "Active" ? "Paused" : "Active" } : campaign) }));
    notify("Campaign status updated.");
  }

  return (
    <div>
      <PageHeader eyebrow="Promotion" title="AD Management" description="Promote your storefront where event customers are already discovering vendors." actions={<Button onClick={() => setCreateOpen(true)}><Plus size={16} /> Create campaign</Button>} />

      <Reveal>
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard icon={Megaphone} label="Active campaigns" value={activeCampaigns.length} detail={`${workspace.campaigns.length} total campaigns`} tone="pink" />
          <MetricCard icon={Wallet} label="Total spend" value={formatCurrency(totalSpent)} detail="Across all campaign records" tone="pink" />
          <MetricCard icon={Eye} label="Impressions" value={totalImpressions.toLocaleString("en-IN")} detail="Storefront and listing views" tone="blue" />
          <MetricCard icon={MousePointerClick} label="Click-through rate" value={`${ctr}%`} detail={`${totalClicks.toLocaleString("en-IN")} total clicks`} tone="green" />
        </div>
      </Reveal>

      <Reveal delay={0.08}>
        <Panel>
          <SectionHeading icon={BarChart3} title="Your campaigns" description="Track delivery, engagement, and budget pacing." action={<Badge tone="pink">{activeCampaigns.length} running</Badge>} />
          <div className="space-y-4 p-5 sm:p-6">
            {workspace.campaigns.map((campaign) => {
              const spendPercentage = Math.min(100, Math.round((campaign.spent / campaign.budget) * 100));
              return (
                <div key={campaign.id} className="rounded-2xl border border-[#EFE1E8] bg-[#FFFCFD] p-4 transition hover:border-[#E5C5D3] sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 items-start gap-3"><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${campaign.status === "Active" ? "bg-[#FFF0F5] text-[#D4145A]" : "bg-[#F3EFF1] text-[#9C8792]"}`}><Megaphone size={19} /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="truncate text-[14px] font-semibold text-[#4E3744]">{campaign.name}</h3><Badge tone={campaign.status === "Active" ? "green" : "gray"}>{campaign.status}</Badge></div><p className="mt-1 text-[11px] text-[#A08A95]">{campaign.placement} · {campaign.startDate} to {campaign.endDate}</p></div></div>
                    <div className="grid flex-1 grid-cols-3 gap-3 lg:max-w-[420px]"><div><p className="text-[9px] font-semibold uppercase tracking-wide text-[#AC96A1]">Impressions</p><p className="mt-1 text-[15px] font-bold text-[#5A414D]">{campaign.impressions.toLocaleString("en-IN")}</p></div><div><p className="text-[9px] font-semibold uppercase tracking-wide text-[#AC96A1]">Clicks</p><p className="mt-1 text-[15px] font-bold text-[#5A414D]">{campaign.clicks.toLocaleString("en-IN")}</p></div><div><p className="text-[9px] font-semibold uppercase tracking-wide text-[#AC96A1]">CTR</p><p className="mt-1 text-[15px] font-bold text-[#5A414D]">{campaign.impressions ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2) : "0.00"}%</p></div></div>
                    <Button size="sm" variant="secondary" onClick={() => toggleCampaign(campaign.id)}>{campaign.status === "Active" ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Resume</>}</Button>
                  </div>
                  <div className="mt-4 border-t border-[#F2E7EC] pt-4"><div className="mb-2 flex items-center justify-between text-[11px]"><span className="text-[#9A8490]">Budget used</span><span className="font-semibold text-[#6D515E]">{formatCurrency(campaign.spent)} <span className="font-normal text-[#AB94A0]">of {formatCurrency(campaign.budget)}</span></span></div><ProgressBar value={spendPercentage} tone={spendPercentage > 85 ? "pink" : "brand"} /></div>
                </div>
              );
            })}
          </div>
        </Panel>
      </Reveal>

      <Reveal delay={0.1}>
        <Panel className="mt-6 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF8F0] text-[#248B54]"><TrendingUp size={20} /></span><div><h3 className="text-[14px] font-semibold text-[#503944]">Campaign performance tip</h3><p className="mt-1 text-[12px] leading-5 text-[#987F8B]">Campaigns with a current cover image and at least three portfolio photos typically earn stronger engagement.</p></div></div><Link to="/vendor-dashboard/storefront" className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-bold text-[#D4145A]">Improve storefront <ArrowUpRight size={13} /></Link></div>
        </Panel>
      </Reveal>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create a campaign" description="Set your placement, budget, and schedule. Campaign data is saved in this workspace." size="md" footer={<><Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button><Button type="submit" form="create-campaign-form"><Megaphone size={15} /> Launch campaign</Button></>}>
        <form id="create-campaign-form" onSubmit={createCampaign} className="space-y-5" noValidate>
          <Field label="Campaign name" required error={errors.name}><input className={inputClass} value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="e.g. December Wedding Spotlight" /></Field>
          <Field label="Placement"><SearchableSelect className={inputClass} value={form.placement} onChange={(value) => updateField("placement", value)} options={["Wedding category", "Corporate category", "Homepage featured", "Vendor directory", "Event category pages"]} placeholder="Select placement" ariaLabel="Placement" /></Field>
          <Field label="Total budget" required error={errors.budget} hint="Minimum ₹500"><div className="relative"><span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-[#A48D99]">₹</span><input className={`${inputClass} pl-8`} type="number" min="500" step="100" value={form.budget} onChange={(event) => updateField("budget", event.target.value)} placeholder="5000" /></div></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Start date"><input className={inputClass} type="date" value={form.startDate} onChange={(event) => updateField("startDate", event.target.value)} /></Field><Field label="End date" error={errors.endDate}><input className={inputClass} type="date" value={form.endDate} onChange={(event) => updateField("endDate", event.target.value)} /></Field></div>
          <div className="flex items-start gap-3 rounded-xl bg-[#FFF7FA] p-4"><CalendarDays size={17} className="mt-0.5 shrink-0 text-[#D4145A]" /><p className="text-[12px] leading-5 text-[#947987]">Your campaign will use the selected dates and pause automatically when its budget is reached.</p></div>
        </form>
      </Modal>
    </div>
  );
}
