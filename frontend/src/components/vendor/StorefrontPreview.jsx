import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Clock3,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Play,
  Share2,
  ShieldCheck,
  Store,
} from "lucide-react";
import {
  formatCurrency,
  getInitials,
  getStorefrontImageLabel,
  getStorefrontImages,
} from "./vendorDashboardData";
import "../../pages/VendorStorefront.css";

function PreviewHero({ storefront, compact }) {
  const images = getStorefrontImages(storefront);
  const visibleImages = images.slice(0, compact ? 3 : 5);

  if (!visibleImages.length) {
    return (
      <div className="sp-preview-hero sp-preview-hero--empty">
        <Store size={30} strokeWidth={1.5} />
        <span>Your cover image will appear here</span>
      </div>
    );
  }

  return (
    <div className={`sp-preview-hero sp-preview-hero--${visibleImages.length} ${visibleImages.length === 1 ? "sp-preview-hero--single" : ""}`}>
      {visibleImages.map((image, index) => (
        <div className={`sp-preview-hero-item sp-preview-hero-item--${index + 1}`} key={image}>
          <img src={image} alt={getStorefrontImageLabel(image)} />
          {index === 2 && storefront.videoUrl && (
            <span className="sp-preview-video" aria-label="Showreel available">
              <Play size={13} fill="currentColor" />
            </span>
          )}
        </div>
      ))}
      <div className="sp-preview-hero-actions" aria-hidden="true">
        <span><Heart size={12} /></span>
        <span><Share2 size={12} /></span>
      </div>
      <span className="sp-preview-photo-count">
        <ImageIcon size={11} /> {images.length} photos
      </span>
    </div>
  );
}

export default function StorefrontPreview({
  storefront,
  profile,
  compact = false,
  device = "desktop",
  onInquire,
}) {
  const businessName = profile.businessName || profile.fullName || "Your business name";
  const location = [profile.city, profile.state].filter(Boolean).join(", ") || "Add your operating location";
  const startingPrice = profile.startingPrice ? formatCurrency(profile.startingPrice) : "Custom quote";
  const images = getStorefrontImages(storefront);
  const services = storefront.services?.length ? storefront.services : [profile.serviceCategory].filter(Boolean);
  const packages = (storefront.packages || []).filter((item) => item && item.name).slice(0, compact ? 2 : 3);

  return (
    <div className={`sp-preview ${compact ? "sp-preview--compact" : ""} ${device === "mobile" ? "sp-preview--mobile" : ""}`}>
      {compact && (
        <div className="sp-preview-browser">
          <span /><span /><span />
          <div><ShieldCheck size={10} /> harevent.com/vendor/storefront</div>
        </div>
      )}

      <PreviewHero storefront={storefront} compact={compact} />

      <div className="sp-preview-body">
        <div className="sp-preview-identity">
          <span className="sp-preview-avatar">
            {profile.avatar ? <img src={profile.avatar} alt="" /> : getInitials(businessName)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3>{businessName}</h3>
              <BadgeCheck size={15} className="shrink-0 text-[#D4145A]" aria-label="HarEvent business profile" />
            </div>
            <p><MapPin size={11} /> {location}</p>
          </div>
          <span className={`sp-preview-status ${storefront.isPublished ? "is-live" : ""}`}>
            {storefront.isPublished ? "Live" : "Draft"}
          </span>
        </div>

        <p className="sp-preview-tagline">{storefront.tagline || profile.serviceCategory || "Add a memorable storefront headline"}</p>
        <p className="sp-preview-description">
          {storefront.description || profile.about || "Introduce your signature style, experience, and the events you love to create."}
        </p>

        <div className="sp-preview-facts">
          <div><span>Category</span><strong>{profile.serviceCategory || "Not added"}</strong></div>
          <div><span>Experience</span><strong>{profile.experience || "Add experience"}</strong></div>
          <div><span>Starting from</span><strong>{startingPrice}</strong></div>
        </div>

        {services.length > 0 && (
          <div className="sp-preview-section">
            <h4>Services</h4>
            <div className="sp-preview-services">
              {services.slice(0, compact ? 4 : 6).map((service) => <span key={service}>{service}</span>)}
            </div>
          </div>
        )}

        {packages.length > 0 && (
          <div className="sp-preview-section">
            <div className="sp-preview-section-title"><h4>Popular packages</h4><span>View all</span></div>
            <div className="sp-preview-packages">
              {packages.map((item) => (
                <div className={`sp-preview-package ${item.featured ? "is-featured" : ""}`} key={item.id || item.name}>
                  {item.featured && <span className="sp-preview-popular">Most popular</span>}
                  <h5>{item.name}</h5>
                  <p>{item.description || "A tailored package for your celebration."}</p>
                  <strong>{Number(item.price) > 0 ? formatCurrency(item.price) : "Custom quote"}</strong>
                  <small>{item.priceUnit || "per event"}</small>
                  <ul>
                    {(item.features || []).slice(0, compact ? 2 : 3).map((feature) => <li key={feature}>{feature}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {images.length > 0 && (
          <div className="sp-preview-section">
            <div className="sp-preview-section-title"><h4>Portfolio</h4><span>{images.length} photos</span></div>
            <div className="sp-preview-gallery">
              {images.slice(compact ? 1 : 0, compact ? 5 : 6).map((image) => (
                <div key={image}><img src={image} alt={getStorefrontImageLabel(image)} loading="lazy" /></div>
              ))}
            </div>
          </div>
        )}

        {storefront.videoUrl && !compact && (
          <a className="sp-preview-showreel" href={storefront.videoUrl} target="_blank" rel="noreferrer">
            <span><Play size={18} fill="currentColor" /></span>
            <div><strong>Watch the showreel</strong><small>See the experience in motion</small></div>
            <ArrowRight size={16} />
          </a>
        )}

        {storefront.faqs?.length > 0 && !compact && (
          <div className="sp-preview-section">
            <h4>Good to know</h4>
            <div className="sp-preview-faq"><span>{storefront.faqs[0].question}</span><span>+</span></div>
          </div>
        )}

        <div className="sp-preview-contact">
          <div className="sp-preview-contact-copy">
            <span><MessageSquare size={13} /> Usually responds</span>
            <strong>{profile.responseTime || "Within 24 hours"}</strong>
          </div>
          {onInquire ? (
            <button type="button" onClick={onInquire}>Request quote <ArrowRight size={13} /></button>
          ) : (
            <span className="sp-preview-contact-button">Request quote <ArrowRight size={13} /></span>
          )}
        </div>

        {!compact && (
          <div className="sp-preview-assurance">
            <span><Clock3 size={13} /> Flexible event dates</span>
            <span><Camera size={13} /> Portfolio-backed service</span>
          </div>
        )}
      </div>
    </div>
  );
}
