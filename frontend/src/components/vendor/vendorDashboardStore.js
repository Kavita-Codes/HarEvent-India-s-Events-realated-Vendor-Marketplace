import { createContext, useContext, useEffect, useState } from "react";
import { getDefaultWorkspace, slugifyBusinessName } from "./vendorDashboardData";

export const WORKSPACE_STORAGE_KEY = "harevent_vendor_workspace_v1";
export const USER_STORAGE_KEY = "harevent_user";
export const WORKSPACE_CHANGE_EVENT = "harevent_vendor_workspace_change";

export const VendorDashboardContext = createContext(null);

const demoInquiryIds = new Set(["inq-live-1", "inq-1001", "inq-1002", "inq-1003", "inq-1004", "inq-1005"]);
const demoCampaignIds = new Set(["campaign-1", "campaign-2"]);
const demoEventIds = new Set(["event-1", "event-2", "event-3"]);
const demoPostIds = new Set(["post-1", "post-2", "post-3"]);
const demoReferralNames = new Set(["Bloom & Co.", "Frame Story Studio"]);

export function readVendorUser() {
  try {
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function readArray(value, isDemo = () => false) {
  return Array.isArray(value) ? value.filter((item) => !isDemo(item)) : [];
}

export function readWorkspace(user) {
  const defaults = getDefaultWorkspace(user);

  try {
    const stored = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!stored) return defaults;

    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return defaults;

    const isCurrentVersion = parsed.workspaceVersion === 2;
    const savedProfile = parsed.profile || {};
    const savedBusinessName =
      savedProfile.businessName === "Vendor Partner"
        ? ""
        : savedProfile.businessName || defaults.profile.businessName;
    const profile = {
      ...defaults.profile,
      ...savedProfile,
      fullName: savedProfile.fullName || defaults.profile.fullName,
      businessName: savedBusinessName,
      companyName: savedProfile.companyName || defaults.profile.companyName,
      serviceCategory: savedProfile.serviceCategory || defaults.profile.serviceCategory,
      email: savedProfile.email || defaults.profile.email,
      phone: savedProfile.phone || defaults.profile.phone,
      city: savedProfile.city || defaults.profile.city,
      state: savedProfile.state || defaults.profile.state,
      slug: savedProfile.slug || slugifyBusinessName(savedBusinessName),
      onboardingSaved: isCurrentVersion && savedProfile.onboardingSaved === true,
      documents: readArray(savedProfile.documents),
    };

    if (profile.avatar === "/logoForm.jpeg") profile.avatar = "";
    if (profile.fullName === "Vendor Partner") profile.fullName = "";
    if (profile.businessName === "Vendor Partner") profile.businessName = "";

    const storefront = {
      ...defaults.storefront,
      ...(parsed.storefront || {}),
      gallery: readArray(parsed.storefront?.gallery),
      brochures: readArray(parsed.storefront?.brochures),
      faqs: readArray(parsed.storefront?.faqs),
      services: readArray(parsed.storefront?.services),
      packages: readArray(parsed.storefront?.packages),
    };
    const settings = { ...defaults.settings, ...(parsed.settings || {}) };
    delete settings.communityDigest;

    return {
      ...defaults,
      ...parsed,
      workspaceVersion: 2,
      profile,
      storefront,
      membership:
        isCurrentVersion && ["Basic", "Gold", "Platinum"].includes(parsed.membership)
          ? parsed.membership
          : "",
      inquiries: readArray(parsed.inquiries, (item) => demoInquiryIds.has(item?.id)),
      campaigns: readArray(parsed.campaigns, (item) => !isCurrentVersion && demoCampaignIds.has(item?.id)),
      buddyEvents: readArray(parsed.buddyEvents, (item) => !isCurrentVersion && demoEventIds.has(item?.id)),
      communityPosts: readArray(parsed.communityPosts, (item) => !isCurrentVersion && demoPostIds.has(item?.id)),
      bookings: readArray(parsed.bookings),
      planRequests: readArray(parsed.planRequests),
      coinTransactions: readArray(parsed.coinTransactions),
      availability: {
        blockedDates: readArray(parsed.availability?.blockedDates),
      },
      analytics: {
        ...defaults.analytics,
        ...(parsed.analytics || {}),
      },
      referral: {
        ...defaults.referral,
        ...(parsed.referral || {}),
        referred: readArray(
          parsed.referral?.referred,
          (item) => !isCurrentVersion && demoReferralNames.has(item?.name),
        ),
      },
      settings,
    };
  } catch {
    return defaults;
  }
}

export function useVendorDashboard() {
  const context = useContext(VendorDashboardContext);

  if (!context) {
    throw new Error("useVendorDashboard must be used within VendorDashboardProvider");
  }

  return context;
}

export function persistWorkspace(workspace) {
  localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
  window.dispatchEvent(new Event(WORKSPACE_CHANGE_EVENT));
}

export function createWorkspaceRecordId(prefix) {
  const suffix =
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}-${suffix}`;
}

export function usePublicVendorWorkspace() {
  const [workspace, setWorkspace] = useState(() => readWorkspace(readVendorUser()));

  useEffect(() => {
    const syncWorkspace = () => setWorkspace(readWorkspace(readVendorUser()));
    window.addEventListener(WORKSPACE_CHANGE_EVENT, syncWorkspace);
    window.addEventListener("storage", syncWorkspace);

    return () => {
      window.removeEventListener(WORKSPACE_CHANGE_EVENT, syncWorkspace);
      window.removeEventListener("storage", syncWorkspace);
    };
  }, []);

  return workspace;
}

export function saveVendorInquiry(inquiry) {
  const workspace = readWorkspace(readVendorUser());
  persistWorkspace({
    ...workspace,
    inquiries: [inquiry, ...workspace.inquiries],
  });
}

export function recordPublicProfileView(slug) {
  const workspace = readWorkspace(readVendorUser());
  if (!slug || workspace.profile.slug !== slug || !workspace.storefront.isPublished) return false;

  persistWorkspace({
    ...workspace,
    analytics: {
      ...workspace.analytics,
      profileViews: (Number(workspace.analytics.profileViews) || 0) + 1,
    },
  });
  return true;
}
