import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileCheck2,
  IndianRupee,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import { Reveal } from "../MainAnimation";
import SearchableSelect from "../SearchableSelect";
import { getProfileCompletion, getProfileTasks, slugifyBusinessName } from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Avatar, Badge, Button, Field, inputClass, PageHeader, Panel, ProgressBar, SectionHeading } from "./VendorUI";

const categories = [
  "Wedding Planner",
  "Decorators",
  "Caterers",
  "Photographers",
  "Videographers",
  "Venues",
  "DJ & Music",
  "Makeup Artists",
  "Mehndi Artists",
  "Event Choreographers",
  "Corporate Event Planner",
  "Sound & Lighting",
];

export default function ManageAccount() {
  const { workspace, user, updateProfile, notify } = useVendorDashboard();
  const [form, setForm] = useState(() => ({ ...workspace.profile }));
  const [errors, setErrors] = useState({});
  const fileRef = useRef(null);
  const documentRef = useRef(null);
  const tasks = useMemo(
    () => getProfileTasks(workspace.profile, workspace.storefront),
    [workspace.profile, workspace.storefront],
  );
  const completion = getProfileCompletion(workspace.profile, workspace.storefront);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function handleAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify("Please choose an image file for your profile photo.", "error");
      return;
    }
    if (file.size > 1024 * 1024) {
      notify("Please choose an image smaller than 1 MB.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => updateField("avatar", reader.result);
    reader.onerror = () => notify("The profile photo could not be read.", "error");
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function handleDocuments(event) {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(
      (file) =>
        ["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(file.type) &&
        file.size <= 2 * 1024 * 1024,
    );

    if (!validFiles.length) {
      notify("Choose PDF, JPG, PNG, or WebP files up to 2 MB each.", "error");
      return;
    }
    if (form.documents.length + validFiles.length > 5) {
      notify("You can add up to five business documents.", "error");
      return;
    }

    updateField("documents", [
      ...form.documents,
      ...validFiles.map((file) => ({
        id: `document-${Date.now()}-${file.name}`,
        name: file.name,
        type: file.type,
        size: file.size,
        addedAt: new Date().toISOString(),
      })),
    ]);
    notify(`${validFiles.length} document${validFiles.length > 1 ? "s" : ""} added for review.`);
    event.target.value = "";
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.fullName?.trim()) nextErrors.fullName = "Enter your full name.";
    if (!form.businessName?.trim()) nextErrors.businessName = "Enter your business name.";
    if (!form.phone?.trim()) nextErrors.phone = "Enter a contact number.";
    if (!form.city?.trim()) nextErrors.city = "Enter your operating city.";
    if (!form.state?.trim()) nextErrors.state = "Enter your state.";
    if (!form.serviceCategory?.trim()) nextErrors.serviceCategory = "Choose your primary service category.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      notify("Please complete the highlighted fields.", "error");
      return;
    }

    updateProfile({
      ...form,
      fullName: form.fullName.trim(),
      businessName: form.businessName.trim(),
      slug: slugifyBusinessName(form.businessName),
      phone: form.phone.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      startingPrice: form.startingPrice ? Number(form.startingPrice) : "",
    });
    notify("Your business profile has been updated.");
  }

  const verificationItems = [
    {
      icon: Phone,
      label: "Mobile number",
      value: form.phone || "Not added",
      status: form.phone ? (user?.verifiedAt ? "Verified" : "Pending verification") : "Not added",
      tone: form.phone && user?.verifiedAt ? "green" : "gray",
    },
    {
      icon: Mail,
      label: "Email address",
      value: form.email || "Not added",
      status: form.email ? "Added" : "Not added",
      tone: form.email ? "blue" : "gray",
    },
    {
      icon: FileCheck2,
      label: "Business documents",
      value: form.documents.length ? `${form.documents.length} file${form.documents.length > 1 ? "s" : ""} added` : "GST, PAN, or registration proof",
      status: form.documents.length ? "Pending review" : "Not uploaded",
      tone: form.documents.length ? "pink" : "gray",
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Account"
        title="Manage Account"
        description="Keep your business information accurate and complete so customers can discover and trust your services."
        actions={<Button type="submit" form="vendor-profile-form"><Save size={16} /> Save changes</Button>}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-6">
          <Reveal>
            <Panel>
              <SectionHeading icon={UserRound} title="Business profile" description="This information appears on your public vendor profile." />
              <form id="vendor-profile-form" onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6" noValidate>
                <div className="flex flex-col gap-5 rounded-xl bg-[#FFF7FA] p-5 sm:flex-row sm:items-center">
                  <div className="relative">
                    <Avatar name={form.fullName || form.businessName} src={form.avatar} size="xl" className="ring-4 ring-white" />
                    <button type="button" onClick={() => fileRef.current?.click()} aria-label="Change profile photo" className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#D4145A] text-white shadow-sm"><Camera size={14} /></button>
                    <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[16px] font-semibold text-[#48333E]">Profile photo</h3>
                    <p className="mt-1 text-[13px] leading-5 text-[#957E8A]">Use a clear logo or business photo. JPG, PNG, or WebP up to 1 MB.</p>
                    <button type="button" onClick={() => fileRef.current?.click()} className="mt-3 inline-flex items-center gap-2 text-[13px] font-semibold text-[#D4145A] hover:underline"><Camera size={14} /> Upload new photo</button>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Contact person's full name" required error={errors.fullName}><input className={inputClass} value={form.fullName || ""} onChange={(event) => updateField("fullName", event.target.value)} placeholder="Your full name" autoComplete="name" /></Field>
                  <Field label="Business name" required error={errors.businessName}><input className={inputClass} value={form.businessName || ""} onChange={(event) => updateField("businessName", event.target.value)} placeholder="Your business name" autoComplete="organization" /></Field>
                  <Field label="Company name" hint="Optional legal or display company name"><input className={inputClass} value={form.companyName || ""} onChange={(event) => updateField("companyName", event.target.value)} placeholder="Company name" /></Field>
                  <Field label="Primary service category" required error={errors.serviceCategory}>
                    <SearchableSelect
                      className={inputClass}
                      value={form.serviceCategory || ""}
                      onChange={(value) => updateField("serviceCategory", value)}
                      options={[{ value: "", label: "Select a category" }, ...categories]}
                      placeholder="Select a category"
                      searchPlaceholder="Type to search categories..."
                      ariaLabel="Primary service category"
                      required
                    />
                  </Field>
                  <Field label="Business subcategory"><input className={inputClass} value={form.subcategory || ""} onChange={(event) => updateField("subcategory", event.target.value)} placeholder="e.g. Luxury floral decor" /></Field>
                  <Field label="Years of experience">
                    <SearchableSelect
                      className={inputClass}
                      value={form.experience || ""}
                      onChange={(value) => updateField("experience", value)}
                      options={[
                        { value: "", label: "Select experience" },
                        "Less than 1 year",
                        "1–3 years",
                        "4–7 years",
                        "8+ years",
                      ]}
                      placeholder="Select experience"
                      searchPlaceholder="Type to search experience..."
                      ariaLabel="Years of experience"
                    />
                  </Field>
                  <Field label="Operating city" required error={errors.city}><input className={inputClass} value={form.city || ""} onChange={(event) => updateField("city", event.target.value)} placeholder="City" autoComplete="address-level2" /></Field>
                  <Field label="State" required error={errors.state}><input className={inputClass} value={form.state || ""} onChange={(event) => updateField("state", event.target.value)} placeholder="State" autoComplete="address-level1" /></Field>
                  <Field label="Service areas" hint="Cities or regions you serve"><input className={inputClass} value={form.serviceAreas || ""} onChange={(event) => updateField("serviceAreas", event.target.value)} placeholder="e.g. Pune, Mumbai, Nashik" /></Field>
                  <Field label="Starting price" hint="Leave blank if pricing is customized"><div className="relative"><IndianRupee size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A48D99]" /><input className={`${inputClass} pl-9`} type="number" min="0" value={form.startingPrice || ""} onChange={(event) => updateField("startingPrice", event.target.value)} placeholder="25000" /></div></Field>
                  <Field label="Typical response time">
                    <SearchableSelect
                      className={inputClass}
                      value={form.responseTime || "Within 24 hours"}
                      onChange={(value) => updateField("responseTime", value)}
                      options={["Within 1 hour", "Within 6 hours", "Within 24 hours", "Within 48 hours"]}
                      placeholder="Select response time"
                      searchPlaceholder="Type to search response times..."
                      ariaLabel="Typical response time"
                    />
                  </Field>
                </div>

                <Field label="About your business" hint={`${form.about?.length || 0}/600 characters · Tell customers what makes your work special.`}>
                  <textarea className={`${inputClass} h-32 resize-y py-3`} maxLength={600} value={form.about || ""} onChange={(event) => updateField("about", event.target.value)} placeholder="Share your story, specialties, and approach to creating memorable events..." />
                </Field>
              </form>
            </Panel>
          </Reveal>

          <Reveal delay={0.05}>
            <Panel>
              <SectionHeading icon={Phone} title="Customer contact channels" description="Add the ways customers can reach your business. Public visibility is controlled in Settings." />
              <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                <Field label="Email address" error={errors.email}><input className={inputClass} type="email" value={form.email || ""} onChange={(event) => updateField("email", event.target.value)} placeholder="business@example.com" autoComplete="email" /></Field>
                <Field label="Contact number" required error={errors.phone}><input className={inputClass} type="tel" value={form.phone || ""} onChange={(event) => updateField("phone", event.target.value)} placeholder="+91 98765 43210" autoComplete="tel" /></Field>
                <Field label="WhatsApp number" hint="Include the country code"><input className={inputClass} type="tel" value={form.whatsapp || ""} onChange={(event) => updateField("whatsapp", event.target.value)} placeholder="+91 98765 43210" /></Field>
                <Field label="Business website"><input className={inputClass} type="url" value={form.website || ""} onChange={(event) => updateField("website", event.target.value)} placeholder="https://yourbusiness.com" /></Field>
                <Field label="Instagram profile"><input className={inputClass} type="url" value={form.instagram || ""} onChange={(event) => updateField("instagram", event.target.value)} placeholder="https://instagram.com/yourbusiness" /></Field>
                <Field label="Facebook page"><input className={inputClass} type="url" value={form.facebook || ""} onChange={(event) => updateField("facebook", event.target.value)} placeholder="https://facebook.com/yourbusiness" /></Field>
              </div>
              <div className="flex justify-end border-t border-[#F2E7EC] px-5 py-4 sm:px-6"><Button type="submit" form="vendor-profile-form"><Save size={15} /> Save profile</Button></div>
            </Panel>
          </Reveal>

          <Reveal delay={0.08}>
            <Panel>
              <SectionHeading icon={FileCheck2} title="Business documents" description="Add verification documents for the HarEvent team to review." />
              <div className="space-y-4 p-5 sm:p-6">
                <input ref={documentRef} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleDocuments} />
                <button type="button" onClick={() => documentRef.current?.click()} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#DDBFCD] bg-[#FFF9FB] text-[13px] font-semibold text-[#D4145A] transition hover:border-[#D4145A] hover:bg-[#FFF7FA]"><Upload size={15} /> Choose business documents</button>
                <p className="text-[11px] leading-5 text-[#9A8590]">PDF, JPG, PNG, or WebP up to 2 MB each. Only file details are stored locally until secure document upload is connected.</p>
                {form.documents.map((document) => (
                  <div key={document.id} className="flex items-center gap-3 rounded-xl border border-[#EFE3E9] px-4 py-3">
                    <FileCheck2 size={16} className="shrink-0 text-[#D4145A]" />
                    <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-medium text-[#5B4350]">{document.name}</p><p className="mt-0.5 text-[10px] text-[#A08A96]">{Math.max(1, Math.round(document.size / 1024))} KB · Pending review</p></div>
                    <button type="button" aria-label={`Remove ${document.name}`} onClick={() => updateField("documents", form.documents.filter((item) => item.id !== document.id))} className="text-[#B394A2] hover:text-red-600"><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.1}>
            <Panel>
              <SectionHeading icon={ShieldCheck} title="Verification & trust" description="Verified details help customers book with confidence." />
              <div className="divide-y divide-[#F3E9EE] px-5 sm:px-6">
                {verificationItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-3 py-4">
                    <item.icon size={16} className="shrink-0 text-[#D4145A]" />
                    <div className="min-w-0 flex-1"><p className="text-[13px] font-medium text-[#59414D]">{item.label}</p><p className="mt-1 truncate text-[11px] text-[#A08A96]">{item.value}</p></div>
                    <Badge tone={item.tone}>{item.status === "Verified" && <CheckCircle2 size={11} />}{item.status}</Badge>
                  </div>
                ))}
              </div>
            </Panel>
          </Reveal>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-[96px]">
          <Reveal delay={0.04}>
            <Panel className="p-5 sm:p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A08A96]">Profile strength</p>
              <div className="mt-3 flex items-end justify-between"><p className="text-[30px] font-semibold tracking-tight text-[#3D2D35]">{completion}%</p><span className="pb-1 text-[12px] text-[#9A8590]">{tasks.filter((task) => task.complete).length} of {tasks.length} steps</span></div>
              <ProgressBar value={completion} className="mt-3" />
              <p className="mt-3 text-[12px] leading-5 text-[#927D88]">Complete profiles receive more qualified inquiries.</p>
              <div className="mt-5 space-y-1 border-t border-[#F3E9EE] pt-4">
                {tasks.slice(0, 7).map((task) => (
                  <Link key={task.id} to={task.to} className="group flex items-center gap-2.5 rounded-lg px-2 py-2 text-[12px] text-[#846C78] hover:bg-[#FFF7FA]">
                    <span className={`flex h-4 w-4 items-center justify-center rounded-full ${task.complete ? "bg-[#2DA66B] text-white" : "border border-[#DCCCD4]"}`}>{task.complete && <CheckCircle2 size={10} />}</span>
                    <span className={task.complete ? "line-through opacity-60" : ""}>{task.label}</span>
                    <ChevronRight size={12} className="ml-auto opacity-0 transition group-hover:opacity-100" />
                  </Link>
                ))}
              </div>
              <Link to="/vendor-dashboard/storefront" className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-[#EED8E1] bg-white py-2.5 text-[12px] font-semibold text-[#D4145A] transition hover:bg-[#FFF7FA]">Improve storefront <ChevronRight size={13} /></Link>
            </Panel>
          </Reveal>

          <Reveal delay={0.07}>
            <Panel className="p-5 sm:p-6">
              <h3 className="text-[14px] font-semibold text-[#4B3541]">Business snapshot</h3>
              <dl className="mt-4 space-y-3 text-[12px]">
                <div className="flex items-center justify-between gap-3"><dt className="text-[#9A8590]">Category</dt><dd className="max-w-[170px] truncate text-right font-medium text-[#624B57]">{form.serviceCategory || "Not added"}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="text-[#9A8590]">Location</dt><dd className="max-w-[170px] truncate text-right font-medium text-[#624B57]">{form.city ? `${form.city}${form.state ? `, ${form.state}` : ""}` : "Not added"}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="text-[#9A8590]">Response time</dt><dd className="flex items-center gap-1 font-medium text-[#624B57]"><Clock3 size={12} />{form.responseTime}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="text-[#9A8590]">Profile status</dt><dd><Badge tone={completion === 100 ? "green" : "gray"}>{completion === 100 ? <BadgeCheck size={11} /> : null}{completion === 100 ? "Complete" : "Incomplete"}</Badge></dd></div>
              </dl>
            </Panel>
          </Reveal>
        </aside>
      </div>
    </div>
  );
}
