export const vendorNavigation = [
  { key: "home", label: "Home", to: "/vendor-dashboard", icon: "home", end: true },
  { key: "manage-account", label: "Manage Account", to: "/vendor-dashboard/manage-account", icon: "account" },
  { key: "storefront", label: "My Storefront", to: "/vendor-dashboard/storefront", icon: "storefront" },
  { key: "inquiries", label: "Inquiries", to: "/vendor-dashboard/inquiries", icon: "inquiries" },
  { key: "bookings", label: "Bookings & Availability", to: "/vendor-dashboard/bookings", icon: "bookings" },
  { key: "membership", label: "Packages", to: "/vendor-dashboard/membership", icon: "membership" },
  { key: "ad-management", label: "AD Management", to: "/vendor-dashboard/ad-management", icon: "ads" },
  { key: "analytics", label: "Analytics", to: "/vendor-dashboard/analytics", icon: "analytics" },
  { key: "settings", label: "Settings", to: "/vendor-dashboard/settings", icon: "settings" },
];

export const coverOptions = [
  { src: "/wedding.jpg", label: "Wedding" },
  { src: "/reception.jpg", label: "Reception" },
  { src: "/corporate.jpg", label: "Corporate" },
  { src: "/birthday.jpg", label: "Birthday" },
  { src: "/engagement.jpg", label: "Engagement" },
  { src: "/sangeet.jpg", label: "Sangeet" },
];

export const membershipPlans = [
  {
    id: "Basic",
    name: "Basic",
    eyebrow: "Essential Listing",
    description: "Build a credible local presence and start receiving qualified customer inquiries.",
    bestFor: "New vendors establishing their business on HarEvent",
    groups: [
      {
        title: "Listing & portfolio",
        features: [
          "Basic business listing on HarEvent",
          "Upload up to 5 portfolio photos",
          "Upload 1 business video",
        ],
      },
      {
        title: "Visibility & inquiries",
        features: [
          "Receive up to 3 customer inquiries per month",
          "Standard search placement",
          "City and category visibility",
        ],
      },
      {
        title: "Support",
        features: ["Email and call support"],
      },
    ],
  },
  {
    id: "Gold",
    name: "Gold",
    eyebrow: "Enhanced Visibility",
    description: "Grow your reach with a richer profile, stronger placement, and direct customer contact tools.",
    bestFor: "Growing vendors ready to generate more qualified leads",
    featured: true,
    groups: [
      {
        title: "Profile & media",
        features: [
          "Personalized company webpage",
          "Inquiry form and WhatsApp option on your profile",
          "Upload up to 10 photo albums",
          "Upload up to 5 digital or price brochures",
          "1 blog feature per year",
          "Display WhatsApp contact details",
        ],
      },
      {
        title: "Growth & optimization",
        features: [
          "Priority visibility across HarEvent",
          "Showcase business service packages",
          "Profile optimization guidance",
        ],
      },
      {
        title: "Customer access",
        features: [
          "Receive up to 50 customer inquiries per year",
          "Access direct customer contact details",
        ],
      },
    ],
  },
  {
    id: "Platinum",
    name: "Platinum",
    eyebrow: "Premium Visibility",
    description: "Maximize exposure with premium placement, dedicated support, analytics, and complete brand tools.",
    bestFor: "Established vendors focused on scale and market leadership",
    groups: [
      {
        title: "Profile & brand",
        features: [
          "Personalized company webpage",
          "Inquiry form, WhatsApp, and mobile number on your profile",
          "Upload up to 50 photo albums",
          "Upload up to 5 digital or price brochures",
          "Up to 5 blog features per year",
          "Display WhatsApp, phone, and social media channels",
          "Display your business website",
          "HarEvent Trust Brand Stamp",
        ],
      },
      {
        title: "Premium growth",
        features: [
          "Premium city and state visibility with top search positions",
          "Showcase business service packages",
          "Professional profile optimization by the HarEvent team",
          "Business analytics dashboard",
        ],
      },
      {
        title: "Inquiries & support",
        features: [
          "Unlimited customer inquiries per year",
          "Direct HarEvent support",
          "Exclusive HarEvent Kit",
        ],
      },
    ],
  },
];

export const coinRewards = [
  { id: "reward-1", title: "Advertising credit", description: "Boost your next campaign", cost: 500, icon: "ads" },
  { id: "reward-2", title: "Featured listing", description: "Appear in the featured vendor rail", cost: 1000, icon: "storefront" },
  { id: "reward-3", title: "Profile review credit", description: "One expert profile consultation", cost: 750, icon: "account" },
];

export function getDefaultWorkspace(user) {
  const fullName = user?.fullName === "Vendor Partner" ? "" : user?.fullName || "";
  const businessName = user?.businessName || fullName;

  return {
    workspaceVersion: 2,
    profile: {
      fullName,
      businessName,
      companyName: user?.companyName || businessName,
      serviceCategory: user?.serviceCategory || user?.category || "",
      subcategory: "",
      email: user?.email || "",
      phone: user?.phone || user?.mobile || "",
      whatsapp: "",
      city: user?.city || "",
      state: user?.state || "",
      serviceAreas: "",
      about: "",
      experience: "",
      startingPrice: "",
      responseTime: "Within 24 hours",
      avatar: "",
      website: "",
      instagram: "",
      facebook: "",
      documents: [],
      onboardingSaved: false,
      slug: slugifyBusinessName(businessName),
    },
    storefront: {
      tagline: "",
      description: "",
      coverImage: "",
      gallery: [],
      videoUrl: "",
      brochures: [],
      faqs: [],
      services: [],
      packages: [],
      isPublished: false,
    },
    inquiries: [],
    membership: "",
    planRequests: [],
    bookings: [],
    availability: { blockedDates: [] },
    analytics: {
      profileViews: 0,
      whatsappClicks: 0,
      phoneClicks: 0,
    },
    campaigns: [],
    buddyEvents: [],
    communityPosts: [],
    referral: {
      code: `${slugifyBusinessName(businessName).replace(/-/g, "").slice(0, 10).toUpperCase()}10`,
      referred: [],
    },
    settings: {
      inquiryAlerts: true,
      bookingAlerts: true,
      eventReminders: true,
      showPhone: false,
      showEmail: false,
      showWhatsApp: false,
      marketingUpdates: false,
      notificationsSeenAt: "",
    },
    coins: 0,
    lastCheckIn: "",
    coinTransactions: [],
  };
}

export function slugifyBusinessName(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "vendor";
}

export function getProfileTasks(profile, storefront) {
  return [
    { id: "name", label: "Contact person's full name", weight: 5, complete: Boolean(profile.fullName?.trim()), to: "/vendor-dashboard/manage-account", icon: "account" },
    { id: "business", label: "Business name", weight: 10, complete: Boolean(profile.businessName?.trim()), to: "/vendor-dashboard/manage-account", icon: "company" },
    { id: "category", label: "Primary business category", weight: 10, complete: Boolean(profile.serviceCategory?.trim()), to: "/vendor-dashboard/manage-account", icon: "category" },
    { id: "address", label: "Operating city and state", weight: 8, complete: Boolean(profile.city?.trim() && profile.state?.trim()), to: "/vendor-dashboard/manage-account", icon: "address" },
    { id: "phone", label: "Customer contact number", weight: 7, complete: Boolean(profile.phone?.trim()), to: "/vendor-dashboard/manage-account", icon: "account" },
    { id: "about", label: "About your business", weight: 12, complete: Boolean(profile.about?.trim()), to: "/vendor-dashboard/manage-account", icon: "about" },
    { id: "company", label: "Company name", weight: 3, complete: Boolean((profile.companyName || profile.businessName)?.trim()), to: "/vendor-dashboard/manage-account", icon: "company" },
    { id: "cover", label: "Storefront cover image", weight: 10, complete: Boolean(storefront.coverImage), to: "/vendor-dashboard/storefront", icon: "cover" },
    { id: "albums", label: "Portfolio photos", weight: 10, complete: storefront.gallery.length > 0, to: "/vendor-dashboard/storefront", icon: "albums" },
    { id: "video", label: "Business video", weight: 4, complete: Boolean(storefront.videoUrl?.trim()), to: "/vendor-dashboard/storefront", icon: "video" },
    { id: "services", label: "Services offered", weight: 8, complete: storefront.services.length > 0, to: "/vendor-dashboard/storefront", icon: "services" },
    { id: "packages", label: "Service packages", weight: 6, complete: storefront.packages.length > 0, to: "/vendor-dashboard/storefront", icon: "packages" },
    { id: "faqs", label: "Customer FAQs", weight: 4, complete: storefront.faqs.length > 0, to: "/vendor-dashboard/storefront", icon: "faqs" },
    { id: "brochures", label: "Digital brochures", weight: 3, complete: storefront.brochures.length > 0, to: "/vendor-dashboard/storefront", icon: "brochures" },
  ];
}

export function getProfileCompletion(profile, storefront) {
  const tasks = getProfileTasks(profile, storefront);
  const totalWeight = tasks.reduce((total, task) => total + task.weight, 0);
  const completedWeight = tasks.reduce(
    (total, task) => total + (task.complete ? task.weight : 0),
    0,
  );

  return Math.round((completedWeight / totalWeight) * 100);
}

export function getStorefrontScore(profile, storefront) {
  const checks = [
    profile.businessName,
    profile.serviceCategory,
    profile.city,
    profile.about,
    storefront.coverImage,
    storefront.gallery.length > 0,
    storefront.videoUrl,
    storefront.services.length > 0,
    storefront.packages.length > 0,
    storefront.faqs.length > 0,
    storefront.isPublished,
  ];

  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function getStorefrontImages(storefront = {}) {
  return [...new Set([storefront.coverImage, ...(storefront.gallery || [])].filter(Boolean))];
}

export function getStorefrontImageLabel(src) {
  return coverOptions.find((option) => option.src === src)?.label || "Portfolio image";
}

export function getInitials(name) {
  return (name || "HV")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatDate(value) {
  if (!value) return "Date not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
