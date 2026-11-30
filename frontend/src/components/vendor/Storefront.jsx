import { useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  IndianRupee,
  Info,
  Monitor,
  Package,
  Plus,
  Save,
  Smartphone,
  Sparkles,
  Store,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  coverOptions,
  formatCurrency,
  getStorefrontImageLabel,
  getStorefrontScore,
} from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import StorefrontPreview from "./StorefrontPreview";
import {
  Avatar,
  Badge,
  Button,
  Field,
  inputClass,
  Modal,
  PageHeader,
  Panel,
  ProgressBar,
  SectionHeading,
  Tabs,
  Toggle,
} from "./VendorUI";

const editorTabs = [
  { value: "content", label: "Brand & content" },
  { value: "portfolio", label: "Portfolio" },
  { value: "services", label: "Services & packages" },
  { value: "faqs", label: "FAQs" },
];

function createPackage() {
  return {
    id: `package-${Date.now()}`,
    name: "",
    price: "",
    priceUnit: "per event",
    description: "",
    features: [],
    featured: false,
  };
}

function cloneStorefront(storefront) {
  return {
    ...storefront,
    gallery: [...(storefront.gallery || [])],
    brochures: [...(storefront.brochures || [])],
    faqs: (storefront.faqs || []).map((faq) => ({ ...faq })),
    services: [...(storefront.services || [])],
    packages: (storefront.packages || [])
      .filter((item) => item && typeof item === "object")
      .map((item) => ({ ...item, features: [...(item.features || [])] })),
  };
}

export default function Storefront() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const [form, setForm] = useState(() => cloneStorefront(workspace.storefront));
  const [activeTab, setActiveTab] = useState("content");
  const [serviceInput, setServiceInput] = useState("");
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [packageDraft, setPackageDraft] = useState(null);
  const [packageFeature, setPackageFeature] = useState("");
  const coverInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const brochureInputRef = useRef(null);
  const profile = workspace.profile;
  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(workspace.storefront),
    [form, workspace.storefront],
  );
  const qualityScore = getStorefrontScore(profile, form);
  const canPublish = Boolean(
    profile.onboardingSaved &&
      profile.businessName?.trim() &&
      form.coverImage &&
      form.gallery.length > 0 &&
      form.services.length > 0,
  );
  const qualityChecks = [
    { label: "Business profile completed", complete: profile.onboardingSaved && Boolean(profile.businessName?.trim()) },
    { label: "Cover image selected", complete: Boolean(form.coverImage) },
    { label: "Portfolio photos added", complete: form.gallery.length >= 3 },
    { label: "Services explained", complete: form.services.length >= 3 },
    { label: "Service packages added", complete: form.packages.length > 0 },
    { label: "Customer FAQs added", complete: form.faqs.length > 0 },
  ];

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function togglePublished(value) {
    if (value && !canPublish) {
      notify("Add your business name, cover, portfolio photos, and at least one service before publishing.", "error");
      return;
    }
    updateField("isPublished", value);
  }

  function addService() {
    const value = serviceInput.trim();
    if (!value || form.services.includes(value)) return;
    updateField("services", [...form.services, value]);
    setServiceInput("");
  }

  function moveGalleryImage(index, direction) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= form.gallery.length) return;
    const gallery = [...form.gallery];
    [gallery[index], gallery[nextIndex]] = [gallery[nextIndex], gallery[index]];
    updateField("gallery", gallery);
  }

  function selectGalleryImage(src) {
    if (form.gallery.includes(src) || form.gallery.length >= 6) return;
    updateField("gallery", [...form.gallery, src]);
  }

  function readImage(file, onLoad) {
    if (!file.type.startsWith("image/")) {
      notify("Choose a JPG, PNG, or WebP image.", "error");
      return;
    }
    if (file.size > 700 * 1024) {
      notify("Choose an image smaller than 700 KB so it can be saved on this device.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => onLoad(reader.result);
    reader.onerror = () => notify("The image could not be read. Please try another file.", "error");
    reader.readAsDataURL(file);
  }

  function uploadCover(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    readImage(file, (src) => {
      updateField("coverImage", src);
      notify("Cover image added to your storefront draft.");
    });
    event.target.value = "";
  }

  function uploadGalleryImages(event) {
    const files = Array.from(event.target.files || []).slice(0, 6 - form.gallery.length);
    if (!files.length) return;

    files.forEach((file) => {
      readImage(file, (src) => {
        setForm((current) => (
          current.gallery.includes(src) || current.gallery.length >= 6
            ? current
            : { ...current, gallery: [...current.gallery, src] }
        ));
      });
    });
    event.target.value = "";
  }

  function addBrochures(event) {
    const files = Array.from(event.target.files || [])
      .filter((file) => file.type === "application/pdf")
      .slice(0, 5 - form.brochures.length);
    if (!files.length) {
      notify("Choose PDF brochures and keep a maximum of five files.", "error");
      return;
    }
    updateField("brochures", [...form.brochures, ...files.map((file) => file.name)]);
    notify(`${files.length} brochure${files.length > 1 ? "s" : ""} added to your storefront draft.`);
    event.target.value = "";
  }

  function addFaq() {
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      notify("Add both a question and an answer before saving the FAQ.", "error");
      return;
    }
    updateField("faqs", [
      ...form.faqs,
      { id: `faq-${Date.now()}`, question: faqQuestion.trim(), answer: faqAnswer.trim() },
    ]);
    setFaqQuestion("");
    setFaqAnswer("");
  }

  function savePackage(event) {
    event.preventDefault();
    const name = packageDraft.name.trim();
    if (!name) {
      notify("Give this package a name before adding it.", "error");
      return;
    }

    const nextPackage = {
      ...packageDraft,
      name,
      price: packageDraft.price ? Number(packageDraft.price) : "",
      description: packageDraft.description.trim(),
      features: packageDraft.features.filter(Boolean),
    };
    const exists = form.packages.some((item) => item.id === nextPackage.id);
    updateField(
      "packages",
      exists
        ? form.packages.map((item) => item.id === nextPackage.id ? nextPackage : item)
        : [...form.packages, nextPackage],
    );
    setPackageDraft(null);
    setPackageFeature("");
    notify(`${name} added to your draft. Save changes to update the storefront.`);
  }

  function addPackageFeature() {
    const value = packageFeature.trim();
    if (!value || packageDraft.features.includes(value)) return;
    setPackageDraft((current) => ({ ...current, features: [...current.features, value] }));
    setPackageFeature("");
  }

  function saveStorefront(event) {
    event?.preventDefault();
    updateWorkspace((current) => ({ ...current, storefront: form }));
    notify(form.isPublished ? "Your live storefront has been updated." : "Your storefront draft has been saved.");
  }

  function discardChanges() {
    setForm(cloneStorefront(workspace.storefront));
    setPackageDraft(null);
    notify("Unsaved storefront changes were discarded.");
  }

  function openPublicStorefront() {
    window.open("/vendor/storefront", "_blank", "noopener,noreferrer");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Public presence"
        title="Storefront"
        description="Build a media-first storefront that helps customers understand your work and request the right package."
        actions={
          <>
            <Badge tone={form.isPublished ? "green" : "gray"}>
              {form.isPublished ? "Published" : "Draft"}
              {isDirty && <span className="ml-1 h-1.5 w-1.5 rounded-full bg-[#D95B1B]" />}
            </Badge>
            <Button variant="secondary" onClick={openPublicStorefront}>
              <ExternalLink size={15} /> View storefront
            </Button>
            <Button onClick={saveStorefront} disabled={!isDirty}>
              <Save size={15} /> Save changes
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs tabs={editorTabs} active={activeTab} onChange={setActiveTab} className="w-full sm:w-auto" />
        {isDirty && (
          <button type="button" onClick={discardChanges} className="inline-flex items-center gap-1.5 self-end text-[12px] font-semibold text-[#927986] transition hover:text-[#D4145A]">
            <ArrowLeft size={13} /> Discard changes
          </button>
        )}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
        <div className="min-w-0 space-y-6">
          {activeTab === "content" && (
            <>
              <Panel>
                <SectionHeading icon={Store} title="Storefront identity" description="Give customers a clear first impression of your business." action={<Badge tone="pink">Step 1 of 4</Badge>} />
                <div className="space-y-6 p-5 sm:p-6">
                  <div className="flex flex-col gap-4 rounded-xl bg-[#FFF9F5] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[14px] font-semibold text-[#4D3743]">Storefront visibility</p>
                      <p className="mt-1 text-[12px] leading-5 text-[#947B87]">
                        {canPublish ? "Your storefront meets the minimum publishing requirements." : "Complete your business profile, cover, portfolio, and services to publish."}
                      </p>
                    </div>
                    <Toggle checked={form.isPublished} onChange={togglePublished} label={form.isPublished ? "Published" : "Draft"} />
                  </div>

                  <div className="flex flex-col gap-4 rounded-xl border border-[#F0E3E9] p-4 sm:flex-row sm:items-center">
                    <Avatar name={profile.businessName || profile.fullName} src={profile.avatar} size="lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-[#4A3340]">{profile.businessName || profile.fullName || "Business name not added"}</p>
                      <p className="mt-1 text-[12px] text-[#927986]">{profile.serviceCategory || "Category not added"} · {profile.city || "City not added"}</p>
                    </div>
                    <Link to="/vendor-dashboard/manage-account" className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#B84A16] hover:underline">
                      Edit profile <ChevronRight size={13} />
                    </Link>
                  </div>

                  <Field label="Storefront headline" hint="A short, memorable line that highlights your specialty.">
                    <input className={inputClass} value={form.tagline || ""} onChange={(event) => updateField("tagline", event.target.value)} maxLength={90} placeholder="e.g. Thoughtful celebrations, beautifully crafted" />
                  </Field>
                  <Field label="Storefront description" hint={`${form.description?.length || 0}/500 characters · Lead with what makes your work distinctive.`}>
                    <textarea className={`${inputClass} h-36 resize-y py-3`} value={form.description || ""} onChange={(event) => updateField("description", event.target.value)} maxLength={500} placeholder="Describe your signature style, experience, and what customers can expect..." />
                  </Field>

                  <div className="flex items-start gap-3 rounded-xl bg-[#F8F5F7] p-4 text-[12px] leading-5 text-[#806B77]">
                    <Info size={16} className="mt-0.5 shrink-0 text-[#B84A16]" />
                    <p>Your business name, category, location, experience, starting price, and response time come from Manage Account.</p>
                  </div>
                </div>
              </Panel>
            </>
          )}

          {activeTab === "portfolio" && (
            <>
              <Panel>
                <SectionHeading icon={ImageIcon} title="Cover & portfolio" description="Your strongest images should appear first. Customers can open every photo in the gallery." action={<Badge tone="pink">{form.gallery.length}/6 photos</Badge>} />
                <div className="space-y-7 p-5 sm:p-6">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div><p className="text-[13px] font-semibold text-[#59434F]">Cover image</p><p className="mt-1 text-[11px] text-[#A08A95]">Landscape images work best.</p></div>
                      {form.coverImage && <button type="button" onClick={() => updateField("coverImage", "")} className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#B55A75] hover:text-[#D4145A]"><Trash2 size={12} /> Remove</button>}
                    </div>
                    <div className="relative aspect-[16/7] overflow-hidden rounded-xl border border-[#EEDDE5] bg-[#F8F2F5]">
                      {form.coverImage ? <img src={form.coverImage} alt="Storefront cover" className="h-full w-full object-cover" /> : <div className="flex h-full flex-col items-center justify-center gap-2 text-[#A48D99]"><ImageIcon size={28} /><span className="text-[12px]">Choose a cover image below</span></div>}
                      <button type="button" onClick={() => coverInputRef.current?.click()} className="absolute bottom-3 right-3 inline-flex h-9 items-center gap-2 rounded-lg bg-white/95 px-3 text-[12px] font-semibold text-[#6A4E5C] shadow-sm backdrop-blur transition hover:bg-white"><Upload size={13} /> Upload cover</button>
                      <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={uploadCover} />
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {coverOptions.map((option) => (
                        <button key={option.src} type="button" onClick={() => updateField("coverImage", option.src)} className={`group relative aspect-[4/3] overflow-hidden rounded-lg border-2 transition ${form.coverImage === option.src ? "border-[#D4145A]" : "border-transparent hover:border-[#E7C4D2]"}`}>
                          <img src={option.src} alt={option.label} className="h-full w-full object-cover" loading="lazy" />
                          {form.coverImage === option.src && <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#D4145A] text-white"><Check size={11} /></span>}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#F2E7EC] pt-6">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div><p className="text-[13px] font-semibold text-[#59434F]">Portfolio photos</p><p className="mt-1 text-[11px] text-[#A08A95]">Add up to six images. Use the arrows to set the display order.</p></div>
                      <Button variant="secondary" size="sm" onClick={() => galleryInputRef.current?.click()} disabled={form.gallery.length >= 6}><Plus size={13} /> Upload photos</Button>
                      <input ref={galleryInputRef} type="file" accept="image/*" multiple className="hidden" onChange={uploadGalleryImages} />
                    </div>
                    {form.gallery.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {form.gallery.map((image, index) => (
                          <div key={image} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#EEDDE5] bg-[#F8F2F5]">
                            <img src={image} alt={getStorefrontImageLabel(image)} className="h-full w-full object-cover" />
                            <span className="absolute left-2 top-2 flex h-6 min-w-6 items-center justify-center rounded-md bg-black/55 px-1.5 text-[10px] font-semibold text-white backdrop-blur">{index + 1}</span>
                            <div className="absolute inset-x-2 bottom-2 flex items-center justify-end gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                              <button type="button" onClick={() => moveGalleryImage(index, -1)} disabled={index === 0} aria-label={`Move ${getStorefrontImageLabel(image)} earlier`} className="flex h-7 w-7 items-center justify-center rounded-md bg-white/95 text-[#6A4E5C] shadow-sm disabled:opacity-40"><ArrowUp size={13} /></button>
                              <button type="button" onClick={() => moveGalleryImage(index, 1)} disabled={index === form.gallery.length - 1} aria-label={`Move ${getStorefrontImageLabel(image)} later`} className="flex h-7 w-7 items-center justify-center rounded-md bg-white/95 text-[#6A4E5C] shadow-sm disabled:opacity-40"><ArrowDown size={13} /></button>
                              <button type="button" onClick={() => updateField("gallery", form.gallery.filter((item) => item !== image))} aria-label={`Remove ${getStorefrontImageLabel(image)}`} className="flex h-7 w-7 items-center justify-center rounded-md bg-white/95 text-red-600 shadow-sm"><Trash2 size={13} /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : <div className="rounded-xl border border-dashed border-[#DDBFCD] bg-[#FFFCFD] px-4 py-8 text-center text-[12px] text-[#9A8591]">No portfolio photos yet. Add at least three to build customer confidence.</div>}

                    {coverOptions.some((option) => !form.gallery.includes(option.src)) && (
                      <div className="mt-4">
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A08A95]">Quick add from collection</p>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                          {coverOptions.filter((option) => !form.gallery.includes(option.src)).map((option) => (
                            <button key={option.src} type="button" disabled={form.gallery.length >= 6} onClick={() => selectGalleryImage(option.src)} className="relative aspect-square overflow-hidden rounded-lg border border-[#F0E3E9] disabled:opacity-40">
                              <img src={option.src} alt={option.label} className="h-full w-full object-cover" loading="lazy" />
                              <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white transition hover:bg-black/25"><Plus size={18} /></span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-5 border-t border-[#F2E7EC] pt-6 sm:grid-cols-2">
                    <Field label="Showreel or video URL" hint="YouTube or Vimeo link">
                      <div className="relative"><Video size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A48D99]" /><input type="url" className={`${inputClass} pl-10`} value={form.videoUrl || ""} onChange={(event) => updateField("videoUrl", event.target.value)} placeholder="https://youtube.com/watch?v=..." /></div>
                    </Field>
                    <Field label="Digital brochures" hint="PDF files · maximum 5">
                      <input ref={brochureInputRef} type="file" accept="application/pdf" multiple className="hidden" onChange={addBrochures} />
                      <button type="button" onClick={() => brochureInputRef.current?.click()} disabled={form.brochures.length >= 5} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#DDBFCD] bg-[#FFF9FB] text-[13px] font-semibold text-[#B05273] transition hover:border-[#D4145A] hover:bg-[#FFF2F6] disabled:opacity-40"><Upload size={15} /> Choose PDF brochures</button>
                    </Field>
                  </div>
                  {form.brochures.length > 0 && <div className="flex flex-wrap gap-2">{form.brochures.map((file) => <span key={file} className="inline-flex items-center gap-2 rounded-lg bg-[#F8F2F5] px-3 py-2 text-[11px] text-[#78616D]"><FileText size={13} className="text-[#D4145A]" />{file}<button type="button" aria-label={`Remove ${file}`} onClick={() => updateField("brochures", form.brochures.filter((item) => item !== file))}><X size={12} /></button></span>)}</div>}
                </div>
              </Panel>
            </>
          )}

          {activeTab === "services" && (
            <>
              <Panel>
                <SectionHeading icon={Sparkles} title="Services offered" description="List the specific work customers can book from your storefront." action={<Badge tone="pink">{form.services.length} services</Badge>} />
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input className={inputClass} value={serviceInput} onChange={(event) => setServiceInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addService(); } }} placeholder="e.g. Luxury wedding decor" />
                    <Button variant="secondary" onClick={addService}><Plus size={15} /> Add service</Button>
                  </div>
                  {form.services.length > 0 ? <div className="mt-4 flex flex-wrap gap-2">{form.services.map((service) => <span key={service} className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F5] px-3 py-1.5 text-[12px] font-medium text-[#BD3D68]">{service}<button type="button" aria-label={`Remove ${service}`} onClick={() => updateField("services", form.services.filter((item) => item !== service))}><X size={12} /></button></span>)}</div> : <p className="mt-4 text-[12px] text-[#A18A96]">No services added yet. Add at least three to improve your profile.</p>}
                </div>
              </Panel>

              <Panel>
                <SectionHeading icon={Package} title="Service packages" description="Help customers compare options before they send an inquiry." action={<Button size="sm" onClick={() => { setPackageDraft(createPackage()); setPackageFeature(""); }}><Plus size={14} /> Add package</Button>} />
                <div className="space-y-3 p-5 sm:p-6">
                  {form.packages.length > 0 ? form.packages.map((item, index) => (
                    <div key={item.id || item.name} className={`rounded-xl border p-4 ${item.featured ? "border-[#E7B7CB] bg-[#FFFAFC]" : "border-[#F0E3E9] bg-[#FFFCFD]"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2"><h3 className="text-[14px] font-semibold text-[#4D3542]">{item.name}</h3>{item.featured && <Badge tone="pink">Featured</Badge>}</div>
                          <p className="mt-1 text-[12px] leading-5 text-[#927986]">{item.description || "No package description added."}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button type="button" onClick={() => { setPackageDraft({ ...item, features: [...(item.features || [])] }); setPackageFeature(""); }} className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9A7F8D] transition hover:bg-[#FFF0F5] hover:text-[#D4145A]" aria-label={`Edit ${item.name}`}><ExternalLink size={14} /></button>
                          <button type="button" onClick={() => updateField("packages", form.packages.filter((entry) => entry.id !== item.id))} className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9A7F8D] transition hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${item.name}`}><Trash2 size={14} /></button>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-[#F3E7ED] pt-3">
                        <div><span className="text-[10px] uppercase tracking-wide text-[#A08A95]">Package price</span><p className="mt-1 text-[15px] font-bold text-[#4A3340]">{Number(item.price) > 0 ? formatCurrency(item.price) : "Custom quote"} <span className="text-[11px] font-normal text-[#A08A95]">{item.priceUnit || "per event"}</span></p></div>
                        <span className="text-[11px] text-[#9A8490]">{(item.features || []).length} inclusions</span>
                      </div>
                      {(item.features || []).length > 0 && <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">{item.features.map((feature) => <li key={feature} className="flex items-center gap-1.5 text-[11px] text-[#806B77]"><Check size={12} className="shrink-0 text-[#2DA66B]" />{feature}</li>)}</ul>}
                      <span className="sr-only">Package {index + 1}</span>
                    </div>
                  )) : (
                    <div className="rounded-xl border border-dashed border-[#DDBFCD] bg-[#FFFCFD] px-5 py-9 text-center">
                      <Package size={25} className="mx-auto text-[#C7A7B6]" />
                      <h3 className="mt-3 text-[14px] font-semibold text-[#5D4351]">No service packages yet</h3>
                      <p className="mx-auto mt-1 max-w-sm text-[12px] leading-5 text-[#9A8490]">Add a signature package with a starting price and clear inclusions to reduce back-and-forth questions.</p>
                      <Button variant="secondary" size="sm" className="mt-4" onClick={() => setPackageDraft(createPackage())}><Plus size={13} /> Create your first package</Button>
                    </div>
                  )}
                </div>
              </Panel>
            </>
          )}

          {activeTab === "faqs" && (
            <Panel>
              <SectionHeading icon={CircleHelp} title="Frequently asked questions" description="Answer common customer questions before the first conversation." action={<Badge tone="pink">{form.faqs.length} FAQs</Badge>} />
              <div className="space-y-5 p-5 sm:p-6">
                {form.faqs.length > 0 && <div className="space-y-3">{form.faqs.map((faq) => <div key={faq.id} className="rounded-xl border border-[#F0E2E9] bg-[#FFFCFD] p-4"><div className="flex items-start justify-between gap-3"><p className="text-[13px] font-semibold text-[#59414D]">{faq.question}</p><button type="button" aria-label="Remove FAQ" onClick={() => updateField("faqs", form.faqs.filter((item) => item.id !== faq.id))} className="text-[#B394A2] hover:text-red-600"><Trash2 size={14} /></button></div><p className="mt-2 text-[12px] leading-5 text-[#927985]">{faq.answer}</p></div>)}</div>}
                <div className="rounded-xl bg-[#FFF8FA] p-4">
                  <Field label="New question"><input className={inputClass} value={faqQuestion} onChange={(event) => setFaqQuestion(event.target.value)} placeholder="What should customers know?" /></Field>
                  <Field label="Answer" className="mt-4"><textarea className={`${inputClass} h-24 resize-y py-3`} value={faqAnswer} onChange={(event) => setFaqAnswer(event.target.value)} placeholder="Write a clear, helpful answer..." /></Field>
                  <Button variant="secondary" size="sm" className="mt-4" onClick={addFaq}><Plus size={14} /> Add FAQ</Button>
                </div>
              </div>
            </Panel>
          )}
        </div>

        <aside className="space-y-5 xl:sticky xl:top-6">
          <Panel className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-[#F4E9EE] px-4 py-3.5">
              <div className="flex items-center gap-2"><Eye size={15} className="text-[#C51253]" /><p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#8F7481]">Live preview</p></div>
              <div className="flex items-center gap-1 rounded-lg bg-[#F8F3F6] p-1">
                <button type="button" onClick={() => setPreviewDevice("desktop")} aria-label="Desktop preview" aria-pressed={previewDevice === "desktop"} className={`flex h-7 w-8 items-center justify-center rounded-md transition ${previewDevice === "desktop" ? "bg-white text-[#D4145A] shadow-sm" : "text-[#A28C98]"}`}><Monitor size={14} /></button>
                <button type="button" onClick={() => setPreviewDevice("mobile")} aria-label="Mobile preview" aria-pressed={previewDevice === "mobile"} className={`flex h-7 w-8 items-center justify-center rounded-md transition ${previewDevice === "mobile" ? "bg-white text-[#D4145A] shadow-sm" : "text-[#A28C98]"}`}><Smartphone size={14} /></button>
              </div>
            </div>
            <div className="max-h-[680px] overflow-y-auto bg-[#F4F1F2] p-3">
              <div className={`mx-auto overflow-hidden rounded-xl border border-[#E4D9DF] bg-white shadow-sm transition-[max-width] duration-300 ${previewDevice === "mobile" ? "max-w-[310px]" : "max-w-full"}`}>
                <StorefrontPreview storefront={form} profile={profile} compact device={previewDevice} />
              </div>
            </div>
            <div className="border-t border-[#F4E9EE] p-3">
              <Button variant="secondary" size="sm" className="w-full" onClick={() => setPreviewOpen(true)}><ExternalLink size={13} /> Expand preview</Button>
            </div>
          </Panel>

          <Panel className="p-5">
            <div className="flex items-center justify-between gap-3"><div><p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9A8490]">Storefront quality</p><p className="mt-1 text-[14px] font-semibold text-[#4D3542]">{qualityScore >= 80 ? "Ready to impress" : qualityScore >= 50 ? "Taking shape" : "Needs attention"}</p></div><span className="text-[27px] font-bold tracking-tight text-[#B84A16]">{qualityScore}<span className="text-[13px] font-normal text-[#A08A95]">/100</span></span></div>
            <ProgressBar value={qualityScore} className="mt-4" />
            <ul className="mt-4 space-y-2.5">
              {qualityChecks.map((check) => <li key={check.label} className="flex items-center gap-2 text-[11px] text-[#806B77]">{check.complete ? <CheckCircle2 size={14} className="shrink-0 text-[#2DA66B]" /> : <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#DCCCD4]" />}{check.label}</li>)}
            </ul>
          </Panel>

          <div className="flex items-start gap-3 rounded-xl border border-[#EBDDE4] bg-[#FFF9F5] p-4 text-[11px] leading-5 text-[#8D7683]">
            <BadgeCheck size={16} className="mt-0.5 shrink-0 text-[#B84A16]" />
            <p>Publishing makes this storefront available at <strong className="font-semibold text-[#6D505F]">/vendor/storefront</strong>. You can keep editing after publishing.</p>
          </div>
        </aside>
      </div>

      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} title="Storefront preview" description="Review the customer-facing layout before publishing your latest changes." size="lg" footer={<><Button variant="secondary" onClick={() => setPreviewOpen(false)}>Close preview</Button><Button onClick={() => { saveStorefront(); setPreviewOpen(false); }} disabled={!isDirty}><Save size={15} /> Save & close</Button></>}>
        <StorefrontPreview storefront={form} profile={profile} onInquire={() => setPreviewOpen(false)} />
      </Modal>

      <Modal open={Boolean(packageDraft)} onClose={() => setPackageDraft(null)} title={form.packages.some((item) => item.id === packageDraft?.id) ? "Edit service package" : "Add service package"} description="Set a clear starting price and list the most important inclusions." size="lg" footer={<><Button variant="secondary" onClick={() => setPackageDraft(null)}>Cancel</Button><Button type="submit" form="storefront-package-form"><Check size={15} /> Save package</Button></>}>
        {packageDraft && (
          <form id="storefront-package-form" onSubmit={savePackage} className="space-y-5" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Package name" required><input className={inputClass} value={packageDraft.name} onChange={(event) => setPackageDraft((current) => ({ ...current, name: event.target.value }))} maxLength={70} placeholder="e.g. Signature Wedding Celebration" autoFocus /></Field>
              <Field label="Price" hint="Leave blank for a custom quote"><div className="relative"><IndianRupee size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A48D99]" /><input className={`${inputClass} pl-9`} type="number" min="0" value={packageDraft.price} onChange={(event) => setPackageDraft((current) => ({ ...current, price: event.target.value }))} placeholder="50000" /></div></Field>
              <Field label="Price unit"><select className={inputClass} value={packageDraft.priceUnit} onChange={(event) => setPackageDraft((current) => ({ ...current, priceUnit: event.target.value }))}><option>per event</option><option>per day</option><option>starting at</option><option>per person</option><option>custom quote</option></select></Field>
              <label className="flex items-center gap-3 self-end rounded-xl border border-[#EEDDE5] px-3.5 py-3 text-[12px] font-medium text-[#6C505E]"><input type="checkbox" checked={packageDraft.featured} onChange={(event) => setPackageDraft((current) => ({ ...current, featured: event.target.checked }))} className="h-4 w-4 accent-[#D4145A]" /> Mark as featured package</label>
            </div>
            <Field label="Package description" hint="Explain who this package is best for."><textarea className={`${inputClass} h-24 resize-y py-3`} value={packageDraft.description} onChange={(event) => setPackageDraft((current) => ({ ...current, description: event.target.value }))} maxLength={240} placeholder="Ideal for intimate weddings and pre-wedding celebrations..." /></Field>
            <Field label="Inclusions" hint="Add deliverables one at a time.">
              <div className="flex flex-col gap-2 sm:flex-row"><input className={inputClass} value={packageFeature} onChange={(event) => setPackageFeature(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addPackageFeature(); } }} placeholder="e.g. 8 hours of coverage" /><Button variant="secondary" onClick={addPackageFeature}><Plus size={14} /> Add</Button></div>
              {packageDraft.features.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{packageDraft.features.map((feature) => <span key={feature} className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F5] px-3 py-1.5 text-[11px] font-medium text-[#BD3D68]">{feature}<button type="button" aria-label={`Remove ${feature}`} onClick={() => setPackageDraft((current) => ({ ...current, features: current.features.filter((item) => item !== feature) }))}><X size={11} /></button></span>)}</div>}
            </Field>
          </form>
        )}
      </Modal>
    </div>
  );
}
