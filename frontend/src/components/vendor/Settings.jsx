import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { Reveal } from "../MainAnimation";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Avatar, Button, PageHeader, Panel, SectionHeading, Toggle } from "./VendorUI";

const preferenceKeys = [
  "inquiryAlerts",
  "bookingAlerts",
  "eventReminders",
  "marketingUpdates",
  "showPhone",
  "showWhatsApp",
  "showEmail",
];

function getPreferences(settings) {
  return Object.fromEntries(preferenceKeys.map((key) => [key, Boolean(settings[key])]));
}

export default function Settings() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => getPreferences(workspace.settings));
  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(getPreferences(workspace.settings)),
    [form, workspace.settings],
  );

  function updateSetting(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function saveSettings(event) {
    event.preventDefault();
    updateWorkspace((current) => ({
      ...current,
      settings: { ...current.settings, ...form },
    }));
    notify("Your preferences have been saved.");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Account preferences"
        title="Settings"
        description="Manage password access, notifications, and the contact details customers can see."
      />

      <form
        onSubmit={saveSettings}
        className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="space-y-5">
          <Reveal>
            <Panel>
              <SectionHeading
                icon={LockKeyhole}
                title="Password"
                description="Keep access to your vendor account secure."
              />
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFF7F2] text-[#258B56]">
                    <ShieldCheck size={17} />
                  </span>
                  <p className="max-w-xl text-[12px] leading-5 text-[#826B77]">
                    Vendor sign-in currently uses OTP. This app does not yet have
                    a credential service to save password changes, so contact
                    support for account access help.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  className="shrink-0"
                  onClick={() => {
                    window.location.href = "mailto:harevent2020@gmail.com?subject=Vendor%20account%20access%20help";
                  }}
                >
                  <LockKeyhole size={14} /> Contact support
                </Button>
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.04}>
            <Panel>
              <SectionHeading
                icon={Bell}
                title="Notifications"
                description="Choose which vendor activity should appear in your updates."
              />
              <div className="divide-y divide-[#F1E7EC] px-5 sm:px-6">
                <Toggle
                  checked={Boolean(form.inquiryAlerts)}
                  onChange={(value) => updateSetting("inquiryAlerts", value)}
                  label="New inquiry alerts"
                  description="Know when a customer sends a new request."
                />
                <Toggle
                  checked={Boolean(form.bookingAlerts)}
                  onChange={(value) => updateSetting("bookingAlerts", value)}
                  label="Booking updates"
                  description="Stay informed about confirmed bookings and schedule changes."
                />
                <Toggle
                  checked={Boolean(form.eventReminders)}
                  onChange={(value) => updateSetting("eventReminders", value)}
                  label="Event reminders"
                  description="Keep upcoming event dates visible in your dashboard."
                />
                <Toggle
                  checked={Boolean(form.marketingUpdates)}
                  onChange={(value) => updateSetting("marketingUpdates", value)}
                  label="Product and growth tips"
                  description="Receive occasional ideas to improve your storefront."
                />
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.08}>
            <Panel>
              <SectionHeading
                icon={UserRound}
                title="Profile privacy"
                description="Control which contact methods customers see on your storefront."
              />
              <div className="divide-y divide-[#F1E7EC] px-5 sm:px-6">
                <Toggle
                  checked={Boolean(form.showPhone)}
                  onChange={(value) => updateSetting("showPhone", value)}
                  label="Show phone number"
                  description="Let customers call the number on your business profile."
                />
                <Toggle
                  checked={Boolean(form.showWhatsApp)}
                  onChange={(value) => updateSetting("showWhatsApp", value)}
                  label="Show WhatsApp"
                  description="Add a direct WhatsApp contact option to your storefront."
                />
                <Toggle
                  checked={Boolean(form.showEmail)}
                  onChange={(value) => updateSetting("showEmail", value)}
                  label="Show email address"
                  description="Display your business email as a customer contact option."
                />
              </div>
            </Panel>
          </Reveal>

          <div className="flex flex-col gap-3 rounded-xl border border-[#E8DCE2] bg-[#FCFAFB] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] text-[#8D7683]" role="status">
              {isDirty ? "You have unsaved preference changes." : "Your preferences are up to date."}
            </p>
            <Button
              type="submit"
              disabled={!isDirty}
              className="!bg-[#258B56] !text-white hover:!bg-[#1E7548]"
            >
              Save preferences
            </Button>
          </div>
        </div>

        <aside className="xl:sticky xl:top-6">
          <Reveal delay={0.06}>
            <Panel className="p-5 sm:p-6">
              <h2 className="text-[14px] font-semibold text-[#513944]">Vendor account</h2>
              <div className="mt-4 flex items-center gap-3">
                <Avatar
                  name={workspace.profile.fullName || workspace.profile.businessName}
                  src={workspace.profile.avatar}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[#5A414E]">
                    {workspace.profile.fullName || workspace.profile.businessName || "Vendor account"}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#A08994]">
                    {workspace.profile.businessName || "Business details not added"}
                  </p>
                </div>
              </div>
              <div className="mt-5 space-y-3 border-t border-[#F1E5EB] pt-4 text-[12px] text-[#806673]">
                <p className="break-all">{workspace.profile.email || "No email added"}</p>
                <p>{workspace.profile.phone || "No phone number added"}</p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-5 w-full"
                onClick={() => navigate("/vendor-dashboard/manage-account")}
              >
                Edit account details
              </Button>
            </Panel>
          </Reveal>
        </aside>
      </form>
    </div>
  );
}
