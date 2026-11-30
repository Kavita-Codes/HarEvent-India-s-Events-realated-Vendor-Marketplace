import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCircle2,
  Download,
  Globe2,
  LockKeyhole,
  Mail,
  Monitor,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Reveal } from "../MainAnimation";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Avatar, Badge, Button, Field, inputClass, PageHeader, Panel, SectionHeading, Toggle } from "./VendorUI";

export default function Settings() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => ({ ...workspace.settings }));
  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(workspace.settings), [form, workspace.settings]);

  function updateSetting(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function saveSettings(event) {
    event.preventDefault();
    updateWorkspace((current) => ({ ...current, settings: form }));
    notify("Your workspace preferences have been saved.");
  }

  function exportWorkspace() {
    const data = JSON.stringify({ exportedAt: new Date().toISOString(), vendor: workspace.profile, settings: workspace.settings }, null, 2);
    const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "harevent-vendor-account-data.json";
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Your account data has been exported.");
  }

  return (
    <div>
      <PageHeader eyebrow="Workspace preferences" title="Settings" description="Control how HarEvent communicates with you and how your business appears to customers." actions={<Button type="submit" form="vendor-settings-form" disabled={!isDirty}><Save size={15} /> Save preferences</Button>} />

      <form id="vendor-settings-form" onSubmit={saveSettings} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-6">
          <Reveal>
            <Panel>
              <SectionHeading icon={Bell} title="Notifications" description="Choose the updates you want to receive." />
              <div className="divide-y divide-[#F4E9EE] px-5 sm:px-6">
                <Toggle checked={form.inquiryAlerts} onChange={(value) => updateSetting("inquiryAlerts", value)} label="New inquiry alerts" description="Get notified as soon as a customer sends a new request." />
                <Toggle checked={form.bookingAlerts} onChange={(value) => updateSetting("bookingAlerts", value)} label="Booking updates" description="Stay informed about confirmations, payments, and schedule changes." />
                <Toggle checked={form.eventReminders} onChange={(value) => updateSetting("eventReminders", value)} label="Event reminders" description="Receive checklist and delivery reminders before each event." />
                <Toggle checked={form.communityDigest} onChange={(value) => updateSetting("communityDigest", value)} label="Community digest" description="A weekly summary of useful discussions and partner opportunities." />
                <Toggle checked={form.marketingUpdates} onChange={(value) => updateSetting("marketingUpdates", value)} label="Product & growth tips" description="Occasional ideas to improve your storefront and grow bookings." />
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.05}>
            <Panel>
              <SectionHeading icon={UserRound} title="Profile privacy" description="Decide what customers can see on your public profile." />
              <div className="divide-y divide-[#F4E9EE] px-5 sm:px-6">
                <Toggle checked={form.showPhone} onChange={(value) => updateSetting("showPhone", value)} label="Show phone number" description="Customers can call you directly after viewing your profile." />
                <Toggle checked={form.showEmail} onChange={(value) => updateSetting("showEmail", value)} label="Show email address" description="Display your business email alongside the inquiry form." />
              </div>
              <div className="mx-5 mt-2 mb-5 flex items-start gap-3 rounded-xl bg-[#FFF7FA] p-4 sm:mx-6"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#D4145A]" /><p className="text-[12px] leading-5 text-[#927986]">Your private account details are never shown publicly. Only the contact information you enable above appears on your storefront.</p></div>
            </Panel>
          </Reveal>

          <Reveal delay={0.08}>
            <Panel>
              <SectionHeading icon={Globe2} title="Regional preferences" description="Set the defaults used across your vendor workspace." />
              <div className="grid gap-5 p-5 sm:grid-cols-3 sm:p-6">
                <Field label="Language"><select className={inputClass} value={form.language} onChange={(event) => updateSetting("language", event.target.value)}><option>English</option><option>Hindi</option><option>Marathi</option></select></Field>
                <Field label="Currency"><select className={inputClass} value={form.currency} onChange={(event) => updateSetting("currency", event.target.value)}><option value="INR">INR · Indian Rupee</option><option value="USD">USD · US Dollar</option><option value="AED">AED · UAE Dirham</option></select></Field>
                <Field label="Time zone"><select className={inputClass} value={form.timezone} onChange={(event) => updateSetting("timezone", event.target.value)}><option value="Asia/Kolkata">Asia/Kolkata</option><option value="Asia/Dubai">Asia/Dubai</option><option value="America/New_York">America/New_York</option></select></Field>
              </div>
            </Panel>
          </Reveal>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-[96px]">
          <Reveal delay={0.04}>
            <Panel className="p-5 sm:p-6"><h3 className="text-[14px] font-semibold text-[#513944]">Signed-in account</h3><div className="mt-4 flex items-center gap-3"><Avatar name={workspace.profile.fullName} src={workspace.profile.avatar} size="lg" /><div className="min-w-0"><p className="truncate text-[13px] font-semibold text-[#5A414E]">{workspace.profile.fullName}</p><p className="mt-0.5 truncate text-[11px] text-[#A08994]">{workspace.profile.businessName || "Vendor Partner"}</p></div></div><div className="mt-5 space-y-3 border-t border-[#F1E5EB] pt-4"><div className="flex items-center gap-2 text-[12px] text-[#806673]"><Phone size={13} className="text-[#D4145A]" /><span className="min-w-0 flex-1 truncate">{workspace.profile.phone || "No phone added"}</span><Badge tone="green">Verified</Badge></div><div className="flex items-center gap-2 text-[12px] text-[#806673]"><Mail size={13} className="text-[#D4145A]" /><span className="min-w-0 flex-1 truncate">{workspace.profile.email || "No email added"}</span>{workspace.profile.email && <CheckCircle2 size={13} className="text-[#2DA66B]" />}</div></div></Panel>
          </Reveal>

          <Reveal delay={0.07}>
            <Panel className="p-5 sm:p-6"><h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#513944]"><LockKeyhole size={16} className="text-[#D4145A]" /> Account security</h3><div className="mt-4 rounded-xl bg-[#F8F3F6] p-4"><p className="text-[12px] font-semibold text-[#654B59]">Mobile OTP verification</p><p className="mt-1 text-[11px] leading-5 text-[#9C8591]">Your vendor account is protected with one-time password verification.</p><Badge tone="green" className="mt-3"><ShieldCheck size={11} /> Active</Badge></div><Button variant="secondary" size="sm" className="mt-4 w-full" onClick={() => navigate("/forgot-password", { state: { role: "vendor", from: "/vendor-dashboard/settings" } })}>Reset account password</Button></Panel>
          </Reveal>

          <Reveal delay={0.1}>
            <Panel className="p-5 sm:p-6"><h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#513944]"><Download size={16} className="text-[#D4145A]" /> Your data</h3><p className="mt-2 text-[11px] leading-5 text-[#9A8390]">Download a copy of your profile and workspace preferences for your records.</p><Button variant="secondary" size="sm" className="mt-4 w-full" onClick={exportWorkspace}><Download size={14} /> Export account data</Button></Panel>
          </Reveal>

          <Reveal delay={0.12}>
            <Panel className="bg-[#FFF8FA] p-5"><div className="flex items-center gap-2 text-[12px] font-semibold text-[#755563]"><Monitor size={15} /> Workspace status</div><p className="mt-2 text-[11px] leading-5 text-[#A08895]">Preferences and vendor workspace changes are stored locally in this browser until backend synchronization is connected.</p><div className="mt-3 flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#2DA66B]" /><span className="text-[10px] font-semibold text-[#4F8B66]">Local storage active</span></div></Panel>
          </Reveal>
        </aside>
      </form>
    </div>
  );
}
