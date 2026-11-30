import { createContext, useContext } from "react";
import { getDefaultWorkspace } from "./vendorDashboardData";

export const WORKSPACE_STORAGE_KEY = "harevent_vendor_workspace_v1";
export const USER_STORAGE_KEY = "harevent_user";

export const VendorDashboardContext = createContext(null);

const demoInquiryIds = new Set(["inq-1001", "inq-1002", "inq-1003", "inq-1004", "inq-1005"]);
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
    const profile = {
      ...defaults.profile,
      ...savedProfile,
      onboardingSaved: isCurrentVersion && savedProfile.onboardingSaved === true,
      documents: readArray(savedProfile.documents),
    };

    if (profile.avatar === "/logoForm.jpeg") profile.avatar = "";
    if (profile.fullName === "Vendor Partner") profile.fullName = "";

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
      inquiries: (() => {
        const saved = readArray(
          parsed.inquiries,
          (item) => !isCurrentVersion && demoInquiryIds.has(item?.id),
        );
        return saved.length > 0 ? saved : defaults.inquiries;
      })(),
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
