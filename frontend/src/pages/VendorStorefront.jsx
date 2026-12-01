import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  FileText,
  Heart,
  Image as ImageIcon,
  IndianRupee,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Play,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SearchableSelect from "../components/SearchableSelect";
import AvailabilityCalendar from "../components/vendor/AvailabilityCalendar";
import {
  formatCurrency,
  getInitials,
  getStorefrontImageLabel,
  getStorefrontImages,
} from "../components/vendor/vendorDashboardData";
import {
  readVendorUser,
  recordPublicProfileView,
  saveVendorInquiry,
  usePublicVendorWorkspace,
} from "../components/vendor/vendorDashboardStore";
import { Button, Field, inputClass, Modal } from "../components/vendor/VendorUI";
import "./VendorStorefront.css";

const eventTypes = ["Wedding", "Reception", "Engagement", "Pre-Wedding", "Birthday", "Corporate Event", "Baby Shower", "Other"];

function initialInquiryForm() {
  return {
    name: "",
    phone: "",
    email: "",
    eventType: "Wedding",
    date: "",
    guests: "",
    budget: "",
    city: "",
    message: "",
  };
}

export default function VendorStorefront() {
  const workspace = usePublicVendorWorkspace();
  const user = useMemo(() => readVendorUser(), []);
  const { profile, storefront, settings } = workspace;
  const businessName = profile.businessName || profile.fullName || "HarEvent Vendor";
  const location = [profile.city, profile.state].filter(Boolean).join(", ") || "Location shared on request";
  const images = useMemo(() => getStorefrontImages(storefront), [storefront]);
  const heroImages = images.slice(0, 3);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [activeFaq, setActiveFaq] = useState(0);
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState(() => {
    try {
      return localStorage.getItem("harevent_storefront_saved") === "true";
    } catch {
      return false;
    }
  });
  const [form, setForm] = useState(initialInquiryForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.title = `${businessName} | HarEvent Storefront`;
    return () => { document.title = "HarEvent"; };
  }, [businessName]);

  useEffect(() => {
    recordPublicProfileView(profile.slug);
  }, [profile.slug]);

  function updateInquiryField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  }

  async function shareStorefront() {
    try {
      if (navigator.share) {
        await navigator.share({ title: businessName, text: `Explore ${businessName} on HarEvent.`, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showNotice("Storefront link copied.");
      }
    } catch {
      showNotice("Your storefront link is ready to share.");
    }
  }

  function toggleSaved() {
    const next = !saved;
    setSaved(next);
    try {
      localStorage.setItem("harevent_storefront_saved", String(next));
    } catch {
      showNotice("Saved status could not be stored on this device.");
      return;
    }
    showNotice(next ? "Storefront saved to favourites." : "Storefront removed from favourites.");
  }

  function openInquiry() {
    setSubmitted(false);
    setErrors({});
    setInquiryOpen(true);
  }

  function submitInquiry(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Enter your name.";
    if (!/^\+?[\d\s-]{10,15}$/.test(form.phone.trim())) nextErrors.phone = "Enter a valid mobile number.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const inquiry = {
      id: `inquiry-${Date.now()}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      event: form.eventType,
      date: form.date || "Flexible",
      guests: form.guests || "Not specified",
      budget: Number(form.budget) || 0,
      city: form.city.trim(),
      message: form.message.trim() || `Interested in ${form.eventType.toLowerCase()} services.`,
      status: "New",
      received: "Just now",
      createdAt: new Date().toISOString(),
      receivedAt: new Date().toISOString(),
      replies: [],
      source: "Storefront",
    };

    try {
      saveVendorInquiry(inquiry);
      setSubmitted(true);
      setForm(initialInquiryForm());
    } catch {
      showNotice("The inquiry could not be saved. Please try again.");
    }
  }

  function showPreviousImage() {
    setLightboxIndex((current) => (current - 1 + images.length) % images.length);
  }

  function showNextImage() {
    setLightboxIndex((current) => (current + 1) % images.length);
  }

  if (!profile.businessName && !profile.fullName) {
    return (
      <div className="vs-page">
        <Navbar />
        <main className="vs-empty-state">
          <span className="vs-empty-icon"><Store size={30} strokeWidth={1.6} /></span>
          <p className="vs-eyebrow">HarEvent storefront</p>
          <h1>This storefront is being prepared.</h1>
          <p>The vendor has not added their business details yet. Explore other event professionals or create your own storefront.</p>
          <div className="vs-empty-actions">
            <Link to="/vendor-categories" className="vs-primary-button">Explore vendors <ArrowRight size={15} /></Link>
            <Link to="/join-as-vendor" className="vs-secondary-button">Join as a vendor</Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const packages = (storefront.packages || []).filter((item) => item && item.name);
  const services = storefront.services?.length ? storefront.services : [profile.serviceCategory].filter(Boolean);
  const startingPrice = profile.startingPrice ? formatCurrency(profile.startingPrice) : "Custom quote";
  const phoneHref = settings.showPhone && profile.phone ? `tel:${profile.phone.replace(/\s/g, "")}` : "";
  const whatsappHref = settings.showWhatsApp && profile.whatsapp ? `https://wa.me/${profile.whatsapp.replace(/\D/g, "")}` : "";
  const emailHref = settings.showEmail && profile.email ? `mailto:${profile.email}` : "";

  return (
    <div className="vs-page">
      <Navbar />

      <main className="vs-container">
        <nav className="vs-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link><ChevronRight size={13} />
          <Link to="/vendor-categories">Vendors</Link><ChevronRight size={13} />
          <Link to="/vendor-categories">{profile.serviceCategory || "Event services"}</Link><ChevronRight size={13} />
          <span>{businessName}</span>
        </nav>

        {!storefront.isPublished && (
          <div className="vs-preview-notice"><EyeIcon /> Preview mode — this storefront has not been published yet.</div>
        )}

        <section className={`vs-hero vs-hero--${heroImages.length} ${heroImages.length === 1 ? "vs-hero--single" : ""}`} aria-label={`${businessName} portfolio`}>
          {heroImages.length > 0 ? heroImages.map((image, index) => {
            const content = (
              <>
                <img src={image} alt={`${businessName} — ${getStorefrontImageLabel(image)}`} fetchPriority={index === 0 ? "high" : "auto"} />
                <span className="vs-hero-shade" />
                {index === 2 && storefront.videoUrl && <span className="vs-hero-play"><Play size={22} fill="currentColor" /></span>}
              </>
            );
            const className = `vs-hero-item vs-hero-item--${index + 1}`;
            return index === 2 && storefront.videoUrl ? (
              <a key={image} className={className} href={storefront.videoUrl} target="_blank" rel="noreferrer" aria-label="Watch storefront showreel">{content}</a>
            ) : (
              <button key={image} type="button" className={className} onClick={() => setLightboxIndex(images.indexOf(image))} aria-label={`Open ${getStorefrontImageLabel(image)}`}>{content}</button>
            );
          }) : (
            <div className="vs-hero-empty"><Camera size={34} strokeWidth={1.5} /><span>Portfolio coming soon</span></div>
          )}

          <div className="vs-hero-topbar">
            <span className={`vs-live-badge ${storefront.isPublished ? "is-live" : ""}`}><span />{storefront.isPublished ? "Live storefront" : "Storefront preview"}</span>
            <div className="vs-hero-actions">
              <button type="button" onClick={toggleSaved} aria-label={saved ? "Remove from favourites" : "Save to favourites"} aria-pressed={saved} className={saved ? "is-saved" : ""}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button>
              <button type="button" onClick={shareStorefront} aria-label="Share storefront"><Share2 size={17} /></button>
            </div>
          </div>

          {images.length > 0 && <button type="button" className="vs-photo-count" onClick={() => setLightboxIndex(0)}><ImageIcon size={14} /> {images.length} photos</button>}
        </section>

        <header className="vs-profile-heading">
          <div className="vs-profile-avatar">{profile.avatar ? <img src={profile.avatar} alt="" /> : getInitials(businessName)}</div>
          <div className="min-w-0 flex-1">
            <div className="vs-title-line"><h1>{businessName}</h1>{user?.verifiedAt && <span className="vs-verified"><BadgeCheck size={15} /> Verified</span>}</div>
            <p className="vs-location"><MapPin size={14} />{location}{profile.serviceAreas ? <span> · Serving {profile.serviceAreas}</span> : null}</p>
          </div>
          <div className="vs-profile-badges">
            <span><ShieldCheck size={14} /> HarEvent vendor</span>
            <span><Clock3 size={14} /> {profile.responseTime || "Within 24 hours"}</span>
          </div>
        </header>

        <div className="vs-layout">
          <div className="vs-main-column">
            <section className="vs-section" id="about">
              <div className="vs-section-heading"><div><p className="vs-eyebrow">Meet the vendor</p><h2>About {businessName}</h2></div></div>
              <p className="vs-tagline">{storefront.tagline || profile.serviceCategory || "Thoughtful events, beautifully delivered."}</p>
              <p className="vs-copy">{storefront.description || profile.about || "This vendor is preparing a detailed introduction. Send an inquiry to discuss your event, preferred style, and service requirements."}</p>
              <div className="vs-facts">
                <div><span>Business category</span><strong>{profile.serviceCategory || "Event services"}</strong></div>
                <div><span>Experience</span><strong>{profile.experience || "Details on request"}</strong></div>
                <div><span>Starting price</span><strong>{startingPrice}</strong></div>
              </div>
            </section>

            <section className="vs-section" id="availability">
              <div className="vs-section-heading">
                <div>
                  <p className="vs-eyebrow">Plan with confidence</p>
                  <h2>Availability</h2>
                </div>
              </div>
              <AvailabilityCalendar
                bookings={workspace.bookings}
                blockedDates={workspace.availability.blockedDates}
              />
            </section>

            {services.length > 0 && (
              <section className="vs-section" id="services">
                <div className="vs-section-heading"><div><p className="vs-eyebrow">What they offer</p><h2>Services</h2></div><span className="vs-section-count">{services.length} services</span></div>
                <div className="vs-services">
                  {services.map((service, index) => <div key={service} className="vs-service"><span>{String(index + 1).padStart(2, "0")}</span><strong>{service}</strong><ArrowRight size={15} /></div>)}
                </div>
              </section>
            )}

            {packages.length > 0 && (
              <section className="vs-section" id="packages">
                <div className="vs-section-heading"><div><p className="vs-eyebrow">Choose your experience</p><h2>Services & packages</h2></div><span className="vs-section-note">Final pricing depends on event scope</span></div>
                <div className="vs-packages">
                  {packages.map((item) => (
                    <article key={item.id || item.name} className={`vs-package ${item.featured ? "is-featured" : ""}`}>
                      {item.featured && <span className="vs-package-flag"><Sparkles size={12} /> Popular choice</span>}
                      <h3>{item.name}</h3>
                      <p>{item.description || "A tailored service package designed around your event."}</p>
                      <div className="vs-package-price"><strong>{Number(item.price) > 0 ? formatCurrency(item.price) : "Custom quote"}</strong><span>{item.priceUnit || "per event"}</span></div>
                      {(item.features || []).length > 0 && <ul>{item.features.map((feature) => <li key={feature}><Check size={14} />{feature}</li>)}</ul>}
                      <button type="button" onClick={openInquiry}>Enquire about this package <ArrowRight size={14} /></button>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {images.length > 0 && (
              <section className="vs-section" id="portfolio">
                <div className="vs-section-heading"><div><p className="vs-eyebrow">Selected work</p><h2>Portfolio</h2></div><button type="button" className="vs-text-button" onClick={() => setLightboxIndex(0)}>View all photos <ArrowRight size={14} /></button></div>
                <div className="vs-portfolio">
                  {images.map((image, index) => <button type="button" key={image} onClick={() => setLightboxIndex(index)} className="vs-portfolio-item"><img src={image} alt={getStorefrontImageLabel(image)} loading="lazy" /><span><ImageIcon size={15} /> View photo</span></button>)}
                </div>
              </section>
            )}

            {storefront.videoUrl && (
              <section className="vs-section">
                <div className="vs-section-heading"><div><p className="vs-eyebrow">In motion</p><h2>Showreel</h2></div></div>
                <a className="vs-showreel" href={storefront.videoUrl} target="_blank" rel="noreferrer">
                  {heroImages[0] && <img src={heroImages[0]} alt="" loading="lazy" />}
                  <span className="vs-showreel-overlay" />
                  <span className="vs-showreel-play"><Play size={26} fill="currentColor" /></span>
                  <span className="vs-showreel-copy"><strong>Watch the experience</strong><small>Opens in a new tab</small></span>
                  <ExternalLink size={17} />
                </a>
              </section>
            )}

            {storefront.brochures?.length > 0 && (
              <section className="vs-section">
                <div className="vs-section-heading"><div><p className="vs-eyebrow">More details</p><h2>Company brochure</h2></div></div>
                <div className="vs-brochures">{storefront.brochures.map((file) => <div key={file}><span><FileText size={19} /></span><div><strong>{file}</strong><small>Available on request</small></div><button type="button" onClick={openInquiry}>Request brochure <ArrowRight size={13} /></button></div>)}</div>
              </section>
            )}

            {storefront.faqs?.length > 0 && (
              <section className="vs-section" id="faqs">
                <div className="vs-section-heading"><div><p className="vs-eyebrow">Before you inquire</p><h2>Frequently asked questions</h2></div></div>
                <div className="vs-faqs">
                  {storefront.faqs.map((faq, index) => <div key={faq.id} className={`vs-faq ${activeFaq === index ? "is-open" : ""}`}><button type="button" onClick={() => setActiveFaq(activeFaq === index ? null : index)} aria-expanded={activeFaq === index}><span>{faq.question}</span><span>{activeFaq === index ? "−" : "+"}</span></button>{activeFaq === index && <p>{faq.answer}</p>}</div>)}
                </div>
              </section>
            )}
          </div>

          <aside className="vs-sidebar">
            <div className="vs-inquiry-card">
              <p className="vs-eyebrow">Plan your event</p>
              <h2>Check availability</h2>
              <p className="vs-inquiry-intro">Share your event details and receive a tailored response from {businessName}.</p>
              <div className="vs-inquiry-price"><div><span>Starting from</span><strong>{startingPrice}</strong></div><IndianRupee size={20} /></div>
              <dl className="vs-inquiry-details">
                <div><dt><MapPin size={14} /> Location</dt><dd>{location}</dd></div>
                <div><dt><Clock3 size={14} /> Response time</dt><dd>{profile.responseTime || "Within 24 hours"}</dd></div>
                {profile.serviceAreas && <div><dt><Users size={14} /> Service areas</dt><dd>{profile.serviceAreas}</dd></div>}
              </dl>
              {(phoneHref || whatsappHref || emailHref) && <div className="vs-contact-links">{whatsappHref && <a href={whatsappHref} target="_blank" rel="noreferrer"><MessageSquare size={15} /> WhatsApp</a>}{phoneHref && <a href={phoneHref}><Phone size={15} /> Call</a>}{emailHref && <a href={emailHref}><Mail size={15} /> Email</a>}</div>}
              <button type="button" className="vs-primary-button vs-primary-button--full" onClick={openInquiry}>Request a quote <ArrowRight size={15} /></button>
              <p className="vs-privacy"><ShieldCheck size={12} /> Your details are shared with this vendor only.</p>
            </div>

            <div className="vs-next-card">
              <h3>What happens next?</h3>
              <ol>
                <li><span>1</span><div><strong>Send your event details</strong><p>Date, location, guests, and the service you need.</p></div></li>
                <li><span>2</span><div><strong>Get a personal response</strong><p>The vendor confirms availability and asks questions.</p></div></li>
                <li><span>3</span><div><strong>Finalize your package</strong><p>Agree on scope, pricing, and booking terms.</p></div></li>
              </ol>
            </div>
          </aside>
        </div>
      </main>

      <div className="vs-mobile-cta"><div><span>Starting from</span><strong>{startingPrice}</strong></div><button type="button" onClick={openInquiry}>Request quote <ArrowRight size={14} /></button></div>

      <Footer />

      {notice && <div className="vs-notice" role="status"><CheckCircle2 size={16} />{notice}</div>}

      <Modal open={lightboxIndex !== null} onClose={() => setLightboxIndex(null)} title={lightboxIndex !== null ? `${getStorefrontImageLabel(images[lightboxIndex])} · ${lightboxIndex + 1} of ${images.length}` : "Portfolio photo"} description={`${businessName} portfolio`} size="xl">
        {lightboxIndex !== null && <div className="vs-lightbox"><img src={images[lightboxIndex]} alt={getStorefrontImageLabel(images[lightboxIndex])} /><button type="button" onClick={showPreviousImage} aria-label="Previous photo" className="vs-lightbox-prev"><ChevronLeft size={22} /></button><button type="button" onClick={showNextImage} aria-label="Next photo" className="vs-lightbox-next"><ChevronRight size={22} /></button></div>}
      </Modal>

      <Modal open={inquiryOpen} onClose={() => setInquiryOpen(false)} title={submitted ? "Your inquiry has been sent" : `Inquire with ${businessName}`} description={submitted ? "The vendor can now review your event details and respond." : "Tell the vendor what you are planning. You can update details later in the conversation."} size="lg" footer={submitted ? <Button onClick={() => setInquiryOpen(false)}>Done</Button> : <Button type="submit" form="storefront-inquiry-form"><Send size={15} /> Send inquiry</Button>}>
        {submitted ? (
          <div className="vs-inquiry-success"><span><CheckCircle2 size={32} /></span><h3>Thank you for reaching out.</h3><p>Your inquiry has been saved to this workspace. The vendor typically responds {profile.responseTime?.toLowerCase() || "within 24 hours"}.</p><Button variant="secondary" onClick={() => setInquiryOpen(false)}>Continue exploring</Button></div>
        ) : (
          <form id="storefront-inquiry-form" onSubmit={submitInquiry} className="vs-inquiry-form" noValidate>
            <div className="vs-form-grid">
              <Field label="Your name" required error={errors.name}><input className={inputClass} value={form.name} onChange={(event) => updateInquiryField("name", event.target.value)} placeholder="Full name" autoComplete="name" /></Field>
              <Field label="Mobile number" required error={errors.phone}><input className={inputClass} value={form.phone} onChange={(event) => updateInquiryField("phone", event.target.value)} placeholder="10-digit mobile number" inputMode="tel" autoComplete="tel" /></Field>
              <Field label="Email" error={errors.email}><input className={inputClass} type="email" value={form.email} onChange={(event) => updateInquiryField("email", event.target.value)} placeholder="you@example.com" autoComplete="email" /></Field>
              <Field label="Event type"><SearchableSelect className={inputClass} value={form.eventType} onChange={(value) => updateInquiryField("eventType", value)} options={eventTypes} placeholder="Select event type" ariaLabel="Event type" /></Field>
              <Field label="Event date"><input className={inputClass} type="date" min={new Date().toISOString().split("T")[0]} value={form.date} onChange={(event) => updateInquiryField("date", event.target.value)} /></Field>
              <Field label="Event city"><input className={inputClass} value={form.city} onChange={(event) => updateInquiryField("city", event.target.value)} placeholder="City or venue location" autoComplete="address-level2" /></Field>
              <Field label="Expected guests"><SearchableSelect className={inputClass} value={form.guests} onChange={(value) => updateInquiryField("guests", value)} options={[{ value: "", label: "Select guest count" }, "Under 50", "50–100", "100–250", "250–500", "500–1000", "1000+"]} placeholder="Select guest count" ariaLabel="Expected guests" /></Field>
              <Field label="Approximate budget"><SearchableSelect className={inputClass} value={form.budget} onChange={(value) => updateInquiryField("budget", value)} options={[{ value: "", label: "Select budget" }, { value: "25000", label: "Under ₹25,000" }, { value: "50000", label: "₹25,000 – ₹50,000" }, { value: "100000", label: "₹50,000 – ₹1 lakh" }, { value: "300000", label: "₹1 lakh – ₹3 lakh" }, { value: "500000", label: "₹3 lakh – ₹5 lakh" }, { value: "1000000", label: "₹5 lakh+" }]} placeholder="Select budget" ariaLabel="Approximate budget" /></Field>
            </div>
            <Field label="Tell the vendor about your event" hint="Share your preferred style, services, and anything else that matters."><textarea className={`${inputClass} h-28 resize-y py-3`} value={form.message} onChange={(event) => updateInquiryField("message", event.target.value)} maxLength={800} placeholder="We are planning a garden wedding for around 150 guests and need..." /></Field>
          </form>
        )}
      </Modal>
    </div>
  );
}

function EyeIcon() {
  return <ImageIcon size={14} aria-hidden="true" />;
}
