import { Link, Navigate, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Compass } from "lucide-react";
import VendorDashboardProvider from "../components/vendor/VendorDashboardProvider";
import VendorShell from "../components/vendor/VendorShell";
import DashboardHome from "../components/vendor/DashboardHome";
import ManageAccount from "../components/vendor/ManageAccount";
import Storefront from "../components/vendor/Storefront";
import Inquiries from "../components/vendor/Inquiries";
import Bookings from "../components/vendor/Bookings";
import Membership from "../components/vendor/Membership";
import Referral from "../components/vendor/Referral";
import AdManagement from "../components/vendor/AdManagement";
import Analytics from "../components/vendor/Analytics";
import EventBuddy from "../components/vendor/EventBuddy";
import Settings from "../components/vendor/Settings";
import { useVendorDashboard } from "../components/vendor/vendorDashboardStore";
import { Panel } from "../components/vendor/VendorUI";

const dashboardSections = {
  "manage-account": ManageAccount,
  storefront: Storefront,
  inquiries: Inquiries,
  bookings: Bookings,
  membership: Membership,
  referral: Referral,
  "ad-management": AdManagement,
  analytics: Analytics,
  "event-buddy": EventBuddy,
  settings: Settings,
};

function VendorDashboardContent() {
  const { tab } = useParams();
  const { user } = useVendorDashboard();
  const prefersReducedMotion = useReducedMotion();

  if (!user || user.role !== "vendor") return <Navigate to="/" replace />;

  const Section = tab ? dashboardSections[tab] : DashboardHome;
  const activeKey = tab && Section ? tab : "home";

  return (
    <VendorShell activeKey={activeKey}>
      <motion.div
        key={activeKey}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      >
        {Section ? (
          <Section />
        ) : (
          <Panel className="mx-auto mt-10 max-w-xl p-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0F5] text-[#D4145A]"><Compass size={25} /></span>
            <h1 className="mt-5 font-playfair text-[28px] font-bold text-[#402C37]">This section is not available</h1>
            <p className="mt-2 text-[14px] leading-6 text-[#927A86]">The dashboard link may be outdated. Return home to continue managing your vendor account.</p>
            <Link to="/vendor-dashboard" className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#D95B1B] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#C34B12]"><ArrowLeft size={15} /> Back to dashboard</Link>
          </Panel>
        )}
      </motion.div>
    </VendorShell>
  );
}

export default function VendorDashboard() {
  return (
    <VendorDashboardProvider>
      <VendorDashboardContent />
    </VendorDashboardProvider>
  );
}
