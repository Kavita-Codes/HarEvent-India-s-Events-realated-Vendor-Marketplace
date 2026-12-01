import { useEffect, useState } from "react";

export const WISHLIST_STORAGE_KEY = "harevent_wishlist";
const WISHLIST_CHANGE_EVENT = "harevent_wishlist_change";

export function readWishlistVendorIds() {
  try {
    const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      throw new TypeError("Saved wishlist data must be an array.");
    }

    return [...new Set(parsed.filter((id) => typeof id === "string" && id))];
  } catch (error) {
    console.error("Could not read the saved wishlist.", error);
    return [];
  }
}

function saveWishlistVendorIds(vendorIds) {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(vendorIds));
  window.dispatchEvent(new Event(WISHLIST_CHANGE_EVENT));
}

export function useWishlist() {
  const [vendorIds, setVendorIds] = useState(readWishlistVendorIds);

  useEffect(() => {
    const syncWishlist = (event) => {
      if (!event?.key || event.key === WISHLIST_STORAGE_KEY) {
        setVendorIds(readWishlistVendorIds());
      }
    };

    window.addEventListener(WISHLIST_CHANGE_EVENT, syncWishlist);
    window.addEventListener("storage", syncWishlist);

    return () => {
      window.removeEventListener(WISHLIST_CHANGE_EVENT, syncWishlist);
      window.removeEventListener("storage", syncWishlist);
    };
  }, []);

  const toggleVendor = (vendorId) => {
    const currentIds = readWishlistVendorIds();
    const isSaved = currentIds.includes(vendorId);
    const nextIds = isSaved
      ? currentIds.filter((id) => id !== vendorId)
      : [...currentIds, vendorId];

    saveWishlistVendorIds(nextIds);
    setVendorIds(nextIds);
    return !isSaved;
  };

  const removeVendor = (vendorId) => {
    const nextIds = readWishlistVendorIds().filter((id) => id !== vendorId);
    saveWishlistVendorIds(nextIds);
    setVendorIds(nextIds);
  };

  return {
    vendorIds,
    isWishlisted: (vendorId) => vendorIds.includes(vendorId),
    toggleVendor,
    removeVendor,
  };
}
