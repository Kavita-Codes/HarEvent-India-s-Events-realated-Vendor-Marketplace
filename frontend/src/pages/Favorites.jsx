import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Heart,
  MapPin,
  Search,
  Trash2,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getVendorById } from "../data/vendors";
import { vendorListings } from "../data/vendorListings";
import { useWishlist } from "../utils/wishlist";

function findVendor(vendorId) {
  return (
    getVendorById(vendorId) ||
    vendorListings.find(
      (vendor) => vendor.id === vendorId || vendor.slug === vendorId
    )
  );
}

export default function Favorites() {
  const { vendorIds, removeVendor } = useWishlist();
  const [wishlistError, setWishlistError] = useState("");
  const savedVendors = vendorIds
    .map((id) => ({ id, vendor: findVendor(id) }))
    .filter(({ vendor }) => vendor);

  const handleRemoveVendor = (vendorId) => {
    try {
      removeVendor(vendorId);
      setWishlistError("");
    } catch (error) {
      console.error("Could not remove the vendor from the wishlist.", error);
      setWishlistError("Could not update your wishlist. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9FA] font-poppins text-[#30232B]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-[#8A7580]">
          <Link to="/" className="text-[#D4145A] hover:underline">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#51434B]">My Wishlist</span>
        </nav>

        <header className="mb-8 flex flex-col gap-5 rounded-3xl border border-[#F2DEE6] bg-white p-6 shadow-[0_12px_36px_rgba(55,25,40,0.06)] sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#D4145A]">
              <Heart size={15} fill="currentColor" />
              Saved vendors
            </p>
            <h1 className="font-playfair text-3xl font-bold text-[#30232B] sm:text-4xl">
              My Wishlist
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#806B76]">
              Keep the vendors you like in one place and revisit their profiles
              whenever you are ready.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#FFF0F5] text-[#D4145A]">
            <span className="text-xl font-bold leading-none">
              {savedVendors.length}
            </span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-wide">
              Saved
            </span>
          </div>
        </header>

        {wishlistError && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {wishlistError}
          </p>
        )}

        {savedVendors.length > 0 ? (
          <section
            aria-label="Saved vendors"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {savedVendors.map(({ id, vendor }) => {
              const vendorName =
                vendor.fullName || vendor.businessName || "Event vendor";
              const vendorPath = `/vendors/${vendor.slug || vendor.id || id}`;
              const location =
                vendor.location || vendor.cities?.join(", ") || "Location not listed";
              const price =
                vendor.startingPrice ||
                [vendor.priceFrom, vendor.priceNote].filter(Boolean).join(" ");

              return (
                <article
                  key={id}
                  className="overflow-hidden rounded-2xl border border-[#F0DDE4] bg-white shadow-[0_8px_24px_rgba(55,25,40,0.05)] transition hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(55,25,40,0.1)]"
                >
                  <Link to={vendorPath} className="relative block h-52 bg-[#F8EDF1]">
                    <img
                      src={vendor.portfolioImage || "/preview.png"}
                      alt={vendor.imageAlt || vendorName}
                      className="h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.src = "/preview.png";
                      }}
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold text-[#D4145A] shadow-sm">
                      {vendor.category || vendor.serviceType || "Vendor"}
                    </span>
                  </Link>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="truncate font-playfair text-xl font-bold text-[#30232B]">
                          {vendorName}
                        </h2>
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#806B76]">
                          <MapPin size={14} className="shrink-0 text-[#D4145A]" />
                          {location}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveVendor(id)}
                        aria-label={`Remove ${vendorName} from wishlist`}
                        title="Remove from wishlist"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F1DDE5] text-[#D4145A] transition hover:bg-[#FFF0F5]"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-4 flex min-h-10 items-center justify-between gap-3 border-t border-[#F5E8ED] pt-4">
                      <div>
                        <p className="text-[10px] font-medium text-[#9A8490]">
                          Starting price
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-[#493943]">
                          {price || "Contact for pricing"}
                        </p>
                      </div>
                      <Link
                        to={vendorPath}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-4 py-2.5 text-[11px] font-bold text-white transition hover:shadow-md"
                      >
                        View Profile
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <section className="rounded-3xl border border-dashed border-[#E8CDD8] bg-white px-6 py-16 text-center shadow-[0_8px_24px_rgba(55,25,40,0.04)]">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF0F5] text-[#D4145A]">
              <Heart size={27} />
            </span>
            <h2 className="mt-5 font-playfair text-2xl font-bold text-[#30232B]">
              Your wishlist is empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#806B76]">
              Save vendors by tapping the heart on their profile. Your shortlist
              will be waiting here when you come back.
            </p>
            <Link
              to="/vendor-categories"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:shadow-md"
            >
              <Search size={15} />
              Explore vendors
              <ArrowRight size={14} />
            </Link>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
