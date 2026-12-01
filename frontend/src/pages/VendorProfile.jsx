import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock3,
  Heart,
  MapPin,
  Phone,
  Share2,
  Star,
  Users,
  Utensils,
  Sparkles,
  X,
  Camera,
  Music,
  Flower2,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AvailabilityCalendar from "../components/vendor/AvailabilityCalendar";
import { createWorkspaceRecordId, recordPublicProfileView, saveVendorInquiry, usePublicVendorWorkspace } from "../components/vendor/vendorDashboardStore";
import { getVendorById } from "../data/vendors";
import {
  getVendorListingBySlug,
  vendorListings,
} from "../data/vendorListings";
import { useWishlist } from "../utils/wishlist";
import "./VendorProfile.css";

function toVendorProfile(listing) {
  if (!listing) return null;

  return {
    ...listing,
    fullName: listing.fullName || listing.businessName,
    startingPrice:
      listing.startingPrice ||
      [listing.priceFrom, listing.priceNote].filter(Boolean).join(" "),
    rating: listing.rating ?? "New",
    reviewCount: listing.reviewCount ?? 0,
    primaryMarket:
      listing.primaryMarket ||
      listing.cities?.join(", ") ||
      listing.location,
    about: listing.about || listing.description,
    filterCategory:
      listing.filterCategory || listing.serviceType || listing.category,
    services: listing.services?.length
      ? listing.services
      : [listing.serviceType || listing.category],
  };
}

const tabs = [
  "Overview",
  "Pricing & Packages",
  "Services",
  "Amenities",
  "Photos",
  "Reviews",
];

const eventTypes = [
  "Wedding",
  "Reception",
  "Engagement",
  "Pre-Wedding",
  "Birthday",
  "Corporate Event",
  "Baby Shower",
  "Anniversary",
  "Other",
];

function useDropdownClose(open, setOpen) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen]);

  return ref;
}

function BrandSelect({ value, onChange, options, placeholder, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useDropdownClose(open, setOpen);
  const searchLabel = ariaLabel || placeholder;
  const selected =
    options.find((option) => option.value === value)?.label || placeholder;
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="he-brand-select" ref={ref}>
      <button
        type="button"
        className={`he-select-trigger ${value ? "" : "is-placeholder"}`}
        onClick={() => {
          setQuery("");
          setOpen((current) => !current);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span>{selected}</span>
        <ChevronDown size={16} className={open ? "is-open" : ""} />
      </button>

      {open && (
        <div className="he-select-menu" aria-label={ariaLabel}>
          <input
            type="text"
            className="he-select-search"
            role="combobox"
            aria-label={`Search ${searchLabel}`}
            aria-autocomplete="list"
            aria-expanded="true"
            placeholder={`Type to search ${searchLabel.toLowerCase()}...`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
              if (event.key === "Enter" && filteredOptions[0]) {
                event.preventDefault();
                onChange(filteredOptions[0].value);
                setQuery("");
                setOpen(false);
              }
            }}
            autoComplete="off"
            autoFocus
          />
          <div role="listbox" aria-label={`${ariaLabel} options`}>
            {filteredOptions.length ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={value === option.value}
                  className={value === option.value ? "is-selected" : ""}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onChange(option.value);
                    setQuery("");
                    setOpen(false);
                  }}
                >
                  {option.label}
                </button>
              ))
            ) : (
              <p className="he-select-empty">No matching options</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EventTypeCombobox({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useDropdownClose(open, setOpen);
  const normalized = value.trim().toLowerCase();
  const filtered = eventTypes.filter((type) =>
    type.toLowerCase().includes(normalized),
  );
  const isCustom = value.trim() && !eventTypes.includes(value.trim());

  const selectType = (type) => {
    onChange(type);
    setOpen(false);
  };

  return (
    <div className="he-combobox" ref={ref}>
      <div className="he-combobox-control">
        <input
          type="text"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpen(true);
            }

            if (event.key === "Enter" && open) {
              event.preventDefault();
              const nextType = filtered[0] || value.trim();
              if (nextType) selectType(nextType);
            }
          }}
          placeholder="Select or type event type"
          aria-label="Event Type"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="event-type-options"
          autoComplete="off"
        />
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-label="Toggle event type options"
        >
          <ChevronDown size={16} className={open ? "is-open" : ""} />
        </button>
      </div>

      {open && (
        <div
          className="he-select-menu"
          id="event-type-options"
          role="listbox"
          aria-label="Event type options"
        >
          {filtered.map((type) => (
            <button
              key={type}
              type="button"
              role="option"
              aria-selected={value === type}
              className={value === type ? "is-selected" : ""}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectType(type)}
            >
              {type}
            </button>
          ))}

          {isCustom && (
            <button
              type="button"
              role="option"
              aria-selected="false"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectType(value.trim())}
            >
              Use "{value.trim()}"
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function QuoteForm({ vendor, onSubmit }) {
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    eventType: "",
    guests: "",
    budget: "",
    details: "",
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const update = (key, value) => {
    setData((old) => ({
      ...old,
      [key]: value,
    }));
  };

  const submit = (e) => {
    e.preventDefault();

    const next = {};

    if (!data.name.trim()) {
      next.name = "Enter your name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      next.email = "Enter a valid email.";
    }

    if (!/^[6-9]\d{9}$/.test(data.phone)) {
      next.phone = "Enter a valid 10-digit mobile number.";
    }

    if (!data.date) {
      next.date = "Select event date.";
    }

    if (!data.eventType.trim()) {
      next.eventType = "Select or enter an event type.";
    }

    if (!data.guests) {
      next.guests = "Select guests.";
    }

    setErrors(next);

    if (Object.keys(next).length === 0) {
      setSubmitted(onSubmit(data) !== false);
    }
  };

  return (
    <form className="he-quote-card" onSubmit={submit} noValidate>
      <div className="he-quote-header">
        <h3>Get Free Quote</h3>

        <p>
          Request pricing from{" "}
          <strong>{vendor.fullName}</strong>
        </p>
      </div>

      <div className="he-quote-body">
        <div className="he-form-grid">
          <label>
            Name
            <input
              type="text"
              placeholder="Your name"
              value={data.name}
              onChange={(e) => update("name", e.target.value)}
            />
            {errors.name && (
              <small className="he-error">{errors.name}</small>
            )}
          </label>

          <label>
            Email
            <input
              type="email"
              placeholder="you@example.com"
              value={data.email}
              onChange={(e) => update("email", e.target.value)}
            />
            {errors.email && (
              <small className="he-error">{errors.email}</small>
            )}
          </label>

          <label>
            Mobile Number
            <input
              type="tel"
              inputMode="numeric"
              maxLength="10"
              placeholder="10-digit mobile number"
              value={data.phone}
              onChange={(e) =>
                update(
                  "phone",
                  e.target.value.replace(/\D/g, "").slice(0, 10)
                )
              }
            />
            {errors.phone && (
              <small className="he-error">{errors.phone}</small>
            )}
          </label>

          <label>
            Event Date
            <div className="he-input-icon">
              <CalendarDays size={16} />
              <input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={data.date}
                onChange={(e) => update("date", e.target.value)}
              />
            </div>

            {errors.date && (
              <small className="he-error">{errors.date}</small>
            )}
          </label>

          <label>
            Event Type
            <EventTypeCombobox
              value={data.eventType}
              onChange={(value) => update("eventType", value)}
            />
            {errors.eventType && (
              <small className="he-error">{errors.eventType}</small>
            )}
          </label>

          <label>
            Number of Guests
            <BrandSelect
              value={data.guests}
              onChange={(value) => update("guests", value)}
              placeholder="Select Guests"
              ariaLabel="Number of Guests"
              options={[
                { value: "Below 50", label: "Below 50" },
                { value: "50 - 100", label: "50 - 100" },
                { value: "100 - 250", label: "100 - 250" },
                { value: "250 - 500", label: "250 - 500" },
                { value: "500 - 1000", label: "500 - 1000" },
                { value: "1000+", label: "1000+" },
              ]}
            />

            {errors.guests && (
              <small className="he-error">{errors.guests}</small>
            )}
          </label>
        </div>

        <label className="he-full-field">
          Your Budget
          <BrandSelect
            value={data.budget}
            onChange={(value) => update("budget", value)}
            placeholder="Select Budget"
            ariaLabel="Your Budget"
            options={[
              { value: "Below ₹50,000", label: "Below ₹50,000" },
              { value: "₹50,000 - ₹1 Lakh", label: "₹50,000 - ₹1 Lakh" },
              { value: "₹1 Lakh - ₹3 Lakh", label: "₹1 Lakh - ₹3 Lakh" },
              { value: "₹3 Lakh - ₹5 Lakh", label: "₹3 Lakh - ₹5 Lakh" },
              { value: "Above ₹5 Lakh", label: "Above ₹5 Lakh" },
            ]}
          />
        </label>

        <label className="he-full-field">
          Tell us about your event
          <textarea
            rows="3"
            placeholder="Tell us about your event..."
            value={data.details}
            onChange={(e) => update("details", e.target.value)}
          />
        </label>

        <button className="he-main-gradient-button" type="submit">
          {submitted ? "Request Submitted" : "Check Availability"}
          <ArrowRight size={17} />
        </button>

        {submitted && (
          <p className="he-secure-note" role="status">
            <CheckCircle2 size={13} />
            Your inquiry has been saved to the vendor inbox on this device.
          </p>
        )}

        <p className="he-secure-note">
          <Check size={13} />
          Your details are shared securely with the vendor.
        </p>
      </div>
    </form>
  );
}

export default function VendorProfile() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const publicWorkspace = usePublicVendorWorkspace();

  const listing = getVendorListingBySlug(vendorId);
  const profileVendor = getVendorById(vendorId);
  const dashboardVendor = useMemo(() => {
    const profile = publicWorkspace.profile;
    if (!profile.businessName || profile.slug !== vendorId) return null;

    const storefront = publicWorkspace.storefront;
    const location = [profile.city, profile.state].filter(Boolean).join(", ");
    const startingPrice = Number(profile.startingPrice);
    return {
      id: profile.slug,
      slug: profile.slug,
      businessName: profile.businessName,
      fullName: profile.businessName,
      category: profile.serviceCategory || "Event services",
      filterCategory: profile.serviceCategory || "Event services",
      location: location || "Location shared on request",
      primaryMarket: location || profile.serviceAreas || "Location shared on request",
      about: storefront.description || profile.about || "This vendor is preparing a detailed introduction.",
      startingPrice: startingPrice > 0
        ? `₹${startingPrice.toLocaleString("en-IN")}`
        : "Custom quote",
      portfolioImage: storefront.coverImage || storefront.gallery[0] || "",
      gallery: storefront.gallery,
      services: storefront.services.length
        ? storefront.services
        : [profile.serviceCategory].filter(Boolean),
      packages: storefront.packages,
      rating: "New",
      reviewCount: 0,
    };
  }, [publicWorkspace, vendorId]);
  const vendor = useMemo(
    () => toVendorProfile(dashboardVendor || profileVendor || listing),
    [dashboardVendor, profileVendor, listing]
  );

  const [activeTab, setActiveTab] = useState("Overview");
  const [activeImage, setActiveImage] = useState(0);
  const [notice, setNotice] = useState("");
  const [lightbox, setLightbox] = useState(false);
  const { isWishlisted, toggleVendor } = useWishlist();
  const profileTabs = dashboardVendor ? [...tabs, "Availability"] : tabs;
  const dashboardProfileIsPublished = Boolean(
    dashboardVendor && publicWorkspace.storefront.isPublished,
  );

  useEffect(() => {
    if (vendor) {
      document.title = `${vendor.fullName} | HarEvent`;
    }
  }, [vendor]);

  useEffect(() => {
    if (dashboardProfileIsPublished) recordPublicProfileView(vendorId);
  }, [dashboardProfileIsPublished, vendorId]);

  const gallery = useMemo(() => {
    if (!vendor) return [];

    const images = [
      vendor.portfolioImage,
      ...(vendor.gallery || []),
    ];

    return [...new Set(images.filter(Boolean))];
  }, [vendor]);

  const similarVendors = useMemo(() => {
    if (!vendor) return [];

    return vendorListings
      .filter(
        (item) =>
          item.id !== vendor.id &&
          (getVendorById(item.id)?.filterCategory ||
            item.filterCategory ||
            item.serviceType ||
            item.category) === vendor.filterCategory
      )
      .slice(0, 3)
      .map((item) => toVendorProfile(getVendorById(item.id) || item));
  }, [vendor]);

  const showNotice = (message) => {
    setNotice(message);

    window.setTimeout(() => {
      setNotice("");
    }, 2800);
  };

  const saved = Boolean(vendor && isWishlisted(vendor.id));

  const handleWishlistToggle = () => {
    try {
      const added = toggleVendor(vendor.id);
      showNotice(
        added
          ? `${vendor.fullName} added to your wishlist.`
          : `${vendor.fullName} removed from your wishlist.`
      );
    } catch (error) {
      console.error("Could not update the wishlist.", error);
      showNotice("Could not update your wishlist. Please try again.");
    }
  };

  const requireLogin = (action) => {
    showNotice(`${action} requires login. Redirecting...`);

    window.setTimeout(() => {
      navigate("/?form=customer");
    }, 1000);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: vendor.fullName,
          text: `Check out ${vendor.fullName} on HarEvent.`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showNotice("Profile link copied.");
      }
    } catch {
      showNotice("Profile link is ready to share.");
    }
  };

  const scrollToQuote = () => {
    document
      .getElementById("quote-section")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  const handleQuoteSubmit = (data) => {
    if (!dashboardProfileIsPublished) {
      showNotice("This vendor's inquiry inbox is not connected yet.");
      return false;
    }

    const budgetValues = {
      "Below ₹50,000": 25000,
      "₹50,000 - ₹1 Lakh": 75000,
      "₹1 Lakh - ₹3 Lakh": 200000,
      "₹3 Lakh - ₹5 Lakh": 400000,
      "Above ₹5 Lakh": 500000,
    };
    const createdAt = new Date().toISOString();
    try {
      saveVendorInquiry({
        id: createWorkspaceRecordId("profile-inquiry"),
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        event: data.eventType,
        date: data.date,
        guests: data.guests,
        budget: budgetValues[data.budget] || 0,
        city: vendor.location,
        message: data.details.trim(),
        status: "New",
        received: "Just now",
        createdAt,
        receivedAt: createdAt,
        replies: [],
        source: "Vendor profile quote form",
      });
      showNotice("Your inquiry was saved to the vendor inbox.");
      return true;
    } catch (error) {
      console.error("Could not save the vendor inquiry.", error);
      showNotice("Your inquiry could not be saved. Please try again.");
      return false;
    }
  };

  const handleCall = () => {
    window.location.href = "tel:+917448181396";
  };

  if (!vendor) {
    return (
      <>
        <Navbar />

        <div className="he-not-found">
          <h1>Vendor Not Found</h1>

          <p>
            The vendor you are looking for does not exist.
          </p>

          <Link to="/" className="he-main-gradient-button">
            Back to Home
          </Link>
        </div>

        <Footer />
      </>
    );
  }

  const priceRows =
    vendor.filterCategory === "Photography"
      ? [
          ["Candid Photography", "Included"],
          ["Cinematic Wedding Films", "Custom"],
          ["Pre-Wedding Shoot", "Custom"],
          ["Traditional Photography", "Custom"],
          ["Full Event Package", vendor.startingPrice],
        ]
      : [
          ["Basic Package", vendor.startingPrice],
          ["Standard Package", "Custom"],
          ["Premium Package", "Custom"],
          ["Custom Package", "Contact Vendor"],
        ];

  return (
    <div className="he-profile-page">
      <Navbar />

      <main className="he-profile-container">
        {/* Breadcrumb */}
        <nav className="he-breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={15} />

          <Link to="/vendor-categories">
            Vendor Category
          </Link>

          <ChevronRight size={15} />

          <Link to="/vendor-categories">
            {vendor.category}
          </Link>

          <ChevronRight size={15} />

          <span>{vendor.fullName}</span>
        </nav>

        {/* =========================================
            HERO PROFILE SECTION
        ========================================= */}
        <section className="he-profile-hero">
          {/* LEFT - IMAGE GALLERY */}
          <div className="he-gallery-area">
            <div className="he-main-gallery">
              <img
                src={gallery[activeImage]}
                alt={vendor.imageAlt}
                onError={(e) => {
                  e.currentTarget.src = "/preview.png";
                }}
              />

              <div className="he-verified-badge">
                <BadgeCheck size={17} />
                HarEvent Verified
              </div>

              {gallery.length > 1 && (
                <>
                  <button
                    className="he-gallery-arrow he-gallery-left"
                    onClick={() =>
                      setActiveImage(
                        (activeImage - 1 + gallery.length) %
                          gallery.length
                      )
                    }
                    aria-label="Previous image"
                  >
                    <ChevronLeft />
                  </button>

                  <button
                    className="he-gallery-arrow he-gallery-right"
                    onClick={() =>
                      setActiveImage(
                        (activeImage + 1) % gallery.length
                      )
                    }
                    aria-label="Next image"
                  >
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>

            <div className="he-thumbnail-row">
              {gallery.map((image, index) => (
                <button
                  key={image}
                  className={`he-thumbnail ${
                    activeImage === index ? "active" : ""
                  }`}
                  onClick={() => setActiveImage(index)}
                >
                  <img
                    src={image}
                    alt={`${vendor.fullName} ${index + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = "/preview.png";
                    }}
                  />
                </button>
              ))}

              <button
                className="he-view-all-photos"
                onClick={() => {
                  setActiveTab("Photos");
                  document
                    .getElementById("details-section")
                    ?.scrollIntoView({
                      behavior: "smooth",
                    });
                }}
              >
                <Camera size={18} />
                <span>View All</span>
              </button>
            </div>
          </div>

          {/* RIGHT - VENDOR SUMMARY */}
          <div className="he-vendor-summary">
            <div className="he-summary-top">
              <div>
                <div className="he-small-label">
                  <span />
                  VERIFIED PROFESSIONAL
                </div>

                <h1>{vendor.fullName}</h1>

                <div className="he-rating-line">
                  <span className="he-stars">
                    <Star size={16} fill="currentColor" />
                  </span>

                  <strong>{vendor.rating}</strong>

                  <span>
                    ({vendor.reviewCount} Reviews)
                  </span>
                </div>
              </div>

              <button
                type="button"
                className={`he-heart-button ${
                  saved ? "saved" : ""
                }`}
                onClick={handleWishlistToggle}
                aria-label={saved ? "Remove vendor from wishlist" : "Add vendor to wishlist"}
                aria-pressed={saved}
                title={saved ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  size={22}
                  fill={saved ? "currentColor" : "none"}
                />
              </button>
            </div>

            <div className="he-location-line">
              <MapPin size={18} />

              <span>{vendor.location}</span>

              <button
                onClick={() =>
                  showNotice("Map location feature opened.")
                }
              >
                View on Map
              </button>
            </div>

            <div className="he-tag-row">
              <span>{vendor.category}</span>
              <span>Verified Vendor</span>
              <span>Professional</span>
            </div>

            <div className="he-feature-list">
              <div>
                <Users size={18} />
                <span>Professional event service</span>
              </div>

              <div>
                <Camera size={18} />
                <span>Portfolio available</span>
              </div>

              <div>
                <Clock3 size={18} />
                <span>Flexible event packages</span>
              </div>

              <div>
                <CheckCircle2 size={18} />
                <span>Verified on HarEvent</span>
              </div>
            </div>

            <div className="he-summary-actions">
              <button
                className="he-primary-action"
                onClick={scrollToQuote}
              >
                Request Pricing
                <ArrowRight size={17} />
              </button>

              <button
                className="he-secondary-action"
                onClick={() =>
                  requireLogin("Hiring this vendor")
                }
              >
                <CheckCircle2 size={17} />
                Hire Vendor
              </button>
            </div>

            <div className="he-small-actions">
              <button
                type="button"
                onClick={handleWishlistToggle}
                aria-pressed={saved}
              >
                <Heart
                  size={17}
                  fill={saved ? "currentColor" : "none"}
                />
                {saved ? "Saved to Wishlist" : "Add to Wishlist"}
              </button>

              <button onClick={handleShare}>
                <Share2 size={17} />
                Share Profile
              </button>
            </div>
          </div>
        </section>

        {/* =========================================
            QUICK INFORMATION STRIP
        ========================================= */}
        <section className="he-quick-stats">
          <div>
            <Users />
            <div>
              <strong>500+</strong>
              <span>Happy Clients</span>
            </div>
          </div>

          <div>
            <Star />
            <div>
              <strong>{vendor.rating}</strong>
              <span>Average Rating</span>
            </div>
          </div>

          <div>
            <Camera />
            <div>
              <strong>100+</strong>
              <span>Events Covered</span>
            </div>
          </div>

          <div>
            <MapPin />
            <div>
              <strong>{vendor.primaryMarket}</strong>
              <span>Primary Market</span>
            </div>
          </div>

          <div>
            <CheckCircle2 />
            <div>
              <strong>Verified</strong>
              <span>HarEvent Vendor</span>
            </div>
          </div>
        </section>

        {/* =========================================
            MAIN CONTENT + SIDEBAR
        ========================================= */}
        <div className="he-content-layout">
          <div className="he-main-content" id="details-section">
            {/* TABS */}
            <div className="he-tabs">
              {profileTabs.map((tab) => (
                <button
                  key={tab}
                  className={
                    activeTab === tab ? "active" : ""
                  }
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* OVERVIEW */}
            {activeTab === "Overview" && (
              <section className="he-section-card">
                <div className="he-about-grid">
                  <div>
                    <h2>About {vendor.fullName}</h2>

                    <p>{vendor.about}</p>

                    <p>
                      {vendor.fullName} provides professional{" "}
                      {vendor.category.toLowerCase()} services
                      for weddings and celebrations. The team
                      focuses on quality, communication and
                      creating memorable experiences for every
                      event.
                    </p>

                    <button
                      className="he-text-button"
                      onClick={() =>
                        showNotice("Full vendor information is shown on this profile.")
                      }
                    >
                      Read More
                      <ArrowRight size={15} />
                    </button>
                  </div>

                  <div className="he-verification-card">
                    <div className="he-verification-title">
                      <BadgeCheck size={19} />
                      HarEvent Verified
                    </div>

                    <div>
                      <CheckCircle2 size={16} />
                      Business Verified
                    </div>

                    <div>
                      <CheckCircle2 size={16} />
                      Contact Verified
                    </div>

                    <div>
                      <CheckCircle2 size={16} />
                      Photos Verified
                    </div>

                    <div>
                      <CheckCircle2 size={16} />
                      Pricing Updated
                    </div>

                    <div>
                      <CheckCircle2 size={16} />
                      Reviews Verified
                    </div>

                    <small>
                      Verified profile on HarEvent
                    </small>
                  </div>
                </div>

                {/* PRICING */}
                <div className="he-subsection">
                  <h2>Pricing (Starting From)</h2>

                  <div className="he-pricing-layout">
                    <div className="he-pricing-table">
                      <div className="he-price-row he-price-heading">
                        <span>Package / Service</span>
                        <span>Starting From</span>
                      </div>

                      {priceRows.map(([name, price]) => (
                        <div
                          className="he-price-row"
                          key={name}
                        >
                          <span>{name}</span>
                          <strong>{price}</strong>
                        </div>
                      ))}

                      <button
                        className="he-outline-button"
                        onClick={scrollToQuote}
                      >
                        View Full Price Details
                        <ArrowRight size={15} />
                      </button>
                    </div>

                    {/* SERVICE HIGHLIGHTS */}
                    <div className="he-amenities">
                      <h3>Services & Highlights</h3>

                      <div className="he-amenity-grid">
                        {vendor.services.map((service) => (
                          <button
                            key={service}
                            onClick={() =>
                              showNotice(`${service} listed by this vendor.`)
                            }
                          >
                            <CheckCircle2 size={20} />
                            <span>{service}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* FEATURED PORTFOLIO */}
                <div className="he-subsection">
                  <div className="he-section-heading">
                    <div>
                      <h2>Portfolio Highlights</h2>
                      <p>
                        Explore work from {vendor.fullName}.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setActiveTab("Photos");
                        window.scrollTo({
                          top:
                            document.getElementById(
                              "details-section"
                            )?.offsetTop || 0,
                          behavior: "smooth",
                        });
                      }}
                    >
                      View All
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  <div className="he-portfolio-row">
                    {gallery.slice(0, 4).map((image, index) => (
                      <button
                        key={image}
                        onClick={() => {
                          setActiveImage(index);
                          setLightbox(true);
                        }}
                      >
                        <img
                          src={image}
                          alt={`${vendor.fullName} portfolio`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* PRICING */}
            {activeTab === "Pricing & Packages" && (
              <section className="he-section-card">
                <div className="he-section-heading">
                  <div>
                    <h2>Pricing & Packages</h2>
                    <p>
                      Packages shown below are starting prices.
                    </p>
                  </div>
                </div>

                <div className="he-big-price">
                  <span>Starting From</span>
                  <strong>{vendor.startingPrice}</strong>
                  <p>
                    Final pricing depends on event type,
                    requirements and package selection.
                  </p>
                </div>

                <div className="he-package-grid">
                  {priceRows.map(([name, price], index) => (
                    <div className="he-package-card" key={name}>
                      <div className="he-package-icon">
                        {index === 0 ? (
                          <Camera />
                        ) : index === 1 ? (
                          <Sparkles />
                        ) : index === 2 ? (
                          <Flower2 />
                        ) : (
                          <Star />
                        )}
                      </div>

                      <h3>{name}</h3>

                      <strong>{price}</strong>

                      <p>
                        Customised according to your
                        celebration requirements.
                      </p>

                      <button onClick={scrollToQuote}>
                        Request Details
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SERVICES */}
            {activeTab === "Services" && (
              <section className="he-section-card">
                <h2>Services Offered</h2>

                <div className="he-service-grid">
                  {vendor.services.map((service, index) => {
                    const ServiceIcon =
                      [
                        Camera,
                        Music,
                        Flower2,
                        Utensils,
                      ][index % 4];

                    return (
                      <div
                        className="he-service-card"
                        key={service}
                      >
                        <div className="he-service-icon">
                          <ServiceIcon size={22} />
                        </div>

                        <h3>{service}</h3>

                        <p>
                          Professional service available
                          as part of customised event
                          packages.
                        </p>

                        <button
                          onClick={scrollToQuote}
                        >
                          Ask for Details
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* SERVICE HIGHLIGHTS */}
            {activeTab === "Amenities" && (
              <section className="he-section-card">
                <h2>Services & Highlights</h2>

                <div className="he-large-amenity-grid">
                  {vendor.services.map((service) => (
                    <button
                      key={service}
                      onClick={() =>
                        showNotice(`${service} listed by this vendor.`)
                      }
                    >
                      <span>
                        <CheckCircle2 size={23} />
                      </span>

                      <strong>{service}</strong>

                      <small>Listed service</small>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {activeTab === "Availability" && dashboardVendor && (
              <section className="he-section-card">
                <h2>Availability</h2>
                <p className="mb-5 text-sm text-[#806B77]">
                  Booked and unavailable dates are marked in red; open dates are marked in green.
                </p>
                <AvailabilityCalendar
                  bookings={publicWorkspace.bookings}
                  blockedDates={publicWorkspace.availability.blockedDates}
                />
              </section>
            )}

            {/* PHOTOS */}
            {activeTab === "Photos" && (
              <section className="he-section-card">
                <div className="he-section-heading">
                  <div>
                    <h2>Portfolio Gallery</h2>
                    <p>
                      Selected work from{" "}
                      {vendor.fullName}.
                    </p>
                  </div>
                </div>

                <div className="he-full-gallery">
                  {gallery.map((image, index) => (
                    <button
                      key={image}
                      onClick={() => {
                        setActiveImage(index);
                        setLightbox(true);
                      }}
                    >
                      <img
                        src={image}
                        alt={`${vendor.fullName} gallery ${index + 1}`}
                        onError={(e) => {
                          e.currentTarget.src = "/preview.png";
                        }}
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* REVIEWS */}
            {activeTab === "Reviews" && (
              <section className="he-section-card">
                <div className="he-review-header">
                  <div className="he-review-big">
                    <strong>{vendor.rating}</strong>

                    <div className="he-review-stars">
                      ★★★★★
                    </div>

                    <span>
                      {vendor.reviewCount} Reviews
                    </span>
                  </div>

                  <div className="he-review-bars">
                    {[
                      ["Quality", "95%"],
                      ["Service", "92%"],
                      ["Communication", "94%"],
                      ["Value", "90%"],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <span>{label}</span>

                        <div className="he-bar">
                          <span
                            style={{ width: value }}
                          />
                        </div>

                        <strong>{value}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="he-review-list">
                  {[
                    {
                      name: "Priya & Rohit",
                      title: "Wedding",
                      text:
                        "The team was professional, creative and very easy to coordinate with. We loved the final result.",
                    },
                    {
                      name: "Ananya Sharma",
                      title: "Engagement",
                      text:
                        "Great communication and beautiful work. Everything was handled smoothly from start to finish.",
                    },
                    {
                      name: "Rahul Mehta",
                      title: "Reception",
                      text:
                        "Very good service and attention to detail. Would definitely recommend this vendor.",
                    },
                  ].map((review) => (
                    <article
                      className="he-review-card"
                      key={review.name}
                    >
                      <div className="he-review-person">
                        <div>
                          {review.name.charAt(0)}
                        </div>

                        <section>
                          <strong>{review.name}</strong>

                          <span>
                            ★★★★★ · {review.title}
                          </span>
                        </section>
                      </div>

                      <p>{review.text}</p>

                      <small>
                        <BadgeCheck size={14} />
                        Verified customer review
                      </small>
                    </article>
                  ))}
                </div>

                <button
                  className="he-main-gradient-button he-review-button"
                  onClick={() =>
                    requireLogin("Writing a review")
                  }
                >
                  Write a Review
                  <ArrowRight size={16} />
                </button>
              </section>
            )}
          </div>

          {/* =========================================
              RIGHT SIDEBAR
          ========================================= */}
          <aside className="he-sidebar">
            <div id="quote-section">
              <QuoteForm
                vendor={vendor}
                onSubmit={handleQuoteSubmit}
              />
            </div>

            {/* Location */}
            <div className="he-sidebar-card">
              <div className="he-sidebar-card-header">
                <h3>Location</h3>

                <button
                  onClick={() =>
                    showNotice("Map location feature opened.")
                  }
                >
                  View on Map
                </button>
              </div>

              <div className="he-map-placeholder">
                <MapPin size={35} />
                <span>{vendor.location}</span>
              </div>
            </div>

            {/* Similar Vendors */}
            {similarVendors.length > 0 && (
              <div className="he-sidebar-card">
                <div className="he-sidebar-card-header">
                  <h3>Similar Vendors</h3>

                  <Link to="/vendor-categories">
                    View All
                  </Link>
                </div>

                <div className="he-similar-list">
                  {similarVendors.map((item) => (
                    <button
                      key={item.id}
                      onClick={() =>
                        navigate(
                          `/vendors/${item.slug}`
                        )
                      }
                    >
                      <img
                        src={item.portfolioImage}
                        alt={item.fullName}
                        onError={(e) => {
                          e.currentTarget.src =
                            "/preview.png";
                        }}
                      />

                      <div>
                        <strong>{item.fullName}</strong>

                        <span>
                          {item.startingPrice}
                        </span>

                        <small>
                          ★ {item.rating}
                        </small>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Contact */}
            <div className="he-contact-card">
              <div>
                <Phone size={24} />
              </div>

              <h3>Need Help?</h3>

              <p>
                Need help choosing the right vendor
                for your event?
              </p>

              <button onClick={handleCall}>
                <Phone size={15} />
                Call HarEvent
              </button>

              <Link to="/contact">
                Talk to an Expert
                <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </main>

      <Footer />

      {/* LIGHTBOX */}
      {lightbox && gallery[activeImage] && (
        <div
          className="he-lightbox"
          onClick={() => setLightbox(false)}
        >
          <button
            className="he-lightbox-close"
            onClick={() => setLightbox(false)}
            aria-label="Close image"
          >
            <X />
          </button>

          <button
            className="he-lightbox-prev"
            onClick={(e) => {
              e.stopPropagation();

              setActiveImage(
                (activeImage - 1 + gallery.length) %
                  gallery.length
              );
            }}
          >
            <ChevronLeft />
          </button>

          <img
            src={gallery[activeImage]}
            alt={vendor.fullName}
            onClick={(e) => e.stopPropagation()}
          />

          <button
            className="he-lightbox-next"
            onClick={(e) => {
              e.stopPropagation();

              setActiveImage(
                (activeImage + 1) % gallery.length
              );
            }}
          >
            <ChevronRight />
          </button>
        </div>
      )}

      {/* NOTICE */}
      {notice && (
        <div className="he-notice">
          <CheckCircle2 size={17} />
          <span>{notice}</span>

          <button onClick={() => setNotice("")}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}