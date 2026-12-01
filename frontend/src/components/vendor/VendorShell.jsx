import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bell,
  BarChart3,
  CalendarCheck,
  Crown,
  Home,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageCircle,
  MessageSquare,
  Phone,
  Settings,
  Store,
  UserCog,
  UserRound,
  X,
} from "lucide-react";
import { formatDate, getProfileCompletion, vendorNavigation } from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Button, Modal, Toast } from "./VendorUI";

const SUPPORT_EMAIL = "harevent2020@gmail.com";
const SUPPORT_PHONE = "+91 74481 81396";
const SUPPORT_PHONE_HREF = "tel:+917448181396";
const SUPPORT_WHATSAPP_URL = "https://wa.me/917448181396";

const SUPPORT_CONTACTS = [
  {
    label: SUPPORT_PHONE,
    href: SUPPORT_PHONE_HREF,
    Icon: Phone,
    iconClass: "text-[#7C6973] group-hover:text-[#D4145A]",
    ariaLabel: "Call HarEvent vendor support",
  },
  {
    label: SUPPORT_PHONE,
    href: SUPPORT_WHATSAPP_URL,
    Icon: MessageCircle,
    iconClass: "text-[#25D366] group-hover:text-[#1DA851]",
    ariaLabel: "Chat with HarEvent vendor support on WhatsApp",
    external: true,
  },
  {
    label: SUPPORT_EMAIL,
    href: `mailto:${SUPPORT_EMAIL}`,
    Icon: Mail,
    iconClass: "text-[#7C6973] group-hover:text-[#D4145A]",
    ariaLabel: "Email HarEvent vendor support",
  },
];

const navIcons = {
  home: Home,
  account: UserCog,
  storefront: Store,
  inquiries: MessageSquare,
  bookings: CalendarCheck,
  membership: Crown,
  ads: Megaphone,
  analytics: BarChart3,
  settings: Settings,
};

function Brand() {
  return (
    <Link
      to="/vendor-dashboard"
      className="flex shrink-0 items-center gap-0"
      aria-label="Vendor dashboard"
    >
      <img
        src="/logoForm.jpeg"
        alt="HarEvent Logo"
        className="h-17 w-17 object-contain"
      />
      <span className="font-playfair bg-gradient-to-r from-[#D4145A] to-[#FF7628] bg-clip-text text-[28px] font-bold leading-none text-transparent">
        HarEvent
      </span>
    </Link>
  );
}

function AccountAvatar({ profile, size = "sm" }) {
  const sizes = {
    sm: "h-9 w-9",
    md: "h-11 w-11",
    lg: "h-14 w-14",
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FFF0F5] text-[#D4145A] ring-1 ring-[#F7D5E2] ${sizes[size]}`}
    >
      {profile.avatar ? (
        <img src={profile.avatar} alt="" className="h-full w-full object-cover" />
      ) : (
        <UserRound size={size === "sm" ? 17 : 22} strokeWidth={1.8} aria-hidden="true" />
      )}
    </span>
  );
}

function SidebarContent({ activeKey, onNavigate, onLogout }) {
  const { workspace } = useVendorDashboard();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[#EFE4EA] px-5 py-5">
        <p className="text-[15px] font-semibold text-[#3A2932]">Vendor Dashboard</p>
        <p className="mt-1 text-[12px] text-[#99838F]">Manage your event business</p>
      </div>

      <nav
        className="vendor-sidebar-scroll min-h-0 flex-1 overflow-y-scroll px-3 py-4"
        aria-label="Vendor dashboard navigation"
      >
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#AC96A2]">
          Workspace
        </p>
        <div className="space-y-1">
          {vendorNavigation.map((item) => {
            const Icon = navIcons[item.icon];

            return (
              <NavLink
                key={item.key}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-colors",
                    isActive || activeKey === item.key
                      ? "bg-[#FFF0F5] text-[#D4145A]"
                      : "text-[#75616C] hover:bg-[#FAF6F8] hover:text-[#3D2D35]",
                  ].join(" ")
                }
              >
                <Icon size={17} strokeWidth={1.8} className="shrink-0" />
                <span className="min-w-0 flex-1">{item.label}</span>
                {item.key === "inquiries" &&
                  workspace.inquiries.some((inquiry) => inquiry.status === "New") && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4145A]" />
                  )}
              </NavLink>
            );
          })}
        </div>

        <div className="mt-4 border-t border-[#EFE4EA] pt-4">
          <div className="mb-2 flex items-center justify-between px-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#AC96A2]">
              Vendor support
            </p>
            <span className="text-[9px] font-semibold uppercase tracking-wide text-[#D4145A]">
              HarEvent
            </span>
          </div>
          <div className="space-y-1">
            {SUPPORT_CONTACTS.map(({ label, href, Icon, iconClass, ariaLabel, external }) => (
              <a
                key={ariaLabel}
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                onClick={onNavigate}
                aria-label={ariaLabel}
                className="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[11px] font-medium text-[#75616C] transition-colors hover:bg-[#FFF7FA] hover:text-[#D4145A]"
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F8F3F6] transition group-hover:bg-white ${iconClass}`}>
                  <Icon size={14} />
                </span>
                <span className="truncate">{label}</span>
              </a>
            ))}
          </div>
        </div>
      </nav>

      <div className="border-t border-[#EFE4EA] p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-[#806B77] transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={16} strokeWidth={1.8} />
          Log out
        </button>
      </div>
    </div>
  );
}

function NotificationsMenu({ workspace, onRead }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const seenAt = Date.parse(workspace.settings.notificationsSeenAt || "") || 0;
  const notifications = [
    ...(workspace.settings.inquiryAlerts
      ? workspace.inquiries
          .filter((inquiry) => inquiry.status === "New")
          .map((inquiry) => ({
            id: `inquiry-${inquiry.id}`,
            title: `New inquiry from ${inquiry.name}`,
            detail: `${inquiry.event || "Event inquiry"} · ${inquiry.createdAt ? formatDate(inquiry.createdAt) : "Just received"}`,
            href: "/vendor-dashboard/inquiries",
            createdAt: inquiry.createdAt,
            kind: "inquiry",
          }))
      : []),
    ...(workspace.settings.bookingAlerts
      ? workspace.bookings
          .filter((booking) => booking.status === "Confirmed")
          .map((booking) => ({
            id: `booking-${booking.id}`,
            title: `Booking confirmed for ${booking.customerName}`,
            detail: `${booking.eventType} · ${formatDate(booking.date)}`,
            href: "/vendor-dashboard/bookings",
            createdAt: booking.createdAt,
            kind: "booking",
          }))
      : []),
  ].sort((a, b) => (Date.parse(b.createdAt || "") || 0) - (Date.parse(a.createdAt || "") || 0));
  const unreadCount = notifications.filter((item) => {
    const createdAt = Date.parse(item.createdAt || "") || 0;
    return createdAt > seenAt || (!seenAt && !createdAt);
  }).length;

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function toggleOpen() {
    setOpen((current) => !current);
    if (!open) onRead();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={open}
        onClick={toggleOpen}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D9E1] bg-white text-[#705765] transition hover:border-[#D9B6C5] hover:bg-[#FFF7FA] hover:text-[#D4145A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A]"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#D4145A] px-1 text-[9px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-12 z-[70] w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-[#E9DCE3] bg-white shadow-[0_16px_45px_rgba(54,27,41,0.16)]"
        >
          <div className="flex items-center justify-between border-b border-[#F1E7EC] px-4 py-3.5">
            <div>
              <h2 className="text-[13px] font-semibold text-[#493640]">Notifications</h2>
              <p className="mt-0.5 text-[10px] text-[#9A8490]">
                {unreadCount ? `${unreadCount} new update${unreadCount === 1 ? "" : "s"}` : "Latest account activity"}
              </p>
            </div>
            {unreadCount > 0 && <span className="h-2 w-2 rounded-full bg-[#D4145A]" />}
          </div>
          {notifications.length ? (
            <div className="max-h-[360px] overflow-y-auto">
              {notifications.slice(0, 8).map((item) => (
                <Link
                  key={item.id}
                  to={item.href}
                  onClick={() => setOpen(false)}
                  className="flex gap-3 border-b border-[#F5EEF1] px-4 py-3.5 transition hover:bg-[#FFFAFC]"
                >
                  <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${item.kind === "inquiry" ? "bg-[#D4145A]" : "bg-[#258B56]"}`} />
                  <span className="min-w-0">
                    <span className="block truncate text-[12px] font-semibold text-[#59414D]">{item.title}</span>
                    <span className="mt-1 block text-[11px] leading-4 text-[#927D88]">{item.detail}</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="px-4 py-7 text-center text-[12px] text-[#927D88]">
              You’re all caught up. New inquiries and booking updates will appear here.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function VendorShell({ activeKey, children }) {
  const { workspace, toast, logout, updateWorkspace } = useVendorDashboard();
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const contentRef = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const completion = getProfileCompletion(workspace.profile, workspace.storefront);
  const businessName = workspace.profile.businessName || workspace.profile.fullName || "Business name not set";
  const serviceCategory = workspace.profile.serviceCategory || "Service category not set";

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  useEffect(() => {
    const contentElement = contentRef.current;
    if (!mobileOpen || !contentElement) return undefined;

    const previousOverflow = contentElement.style.overflow;
    contentElement.style.overflow = "hidden";

    return () => {
      contentElement.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  function confirmLogout() {
    logout();
    setLogoutOpen(false);
    navigate("/");
  }

  return (
    <div className="vendor-dashboard h-[100dvh] overflow-hidden bg-[#F8F5F7] font-poppins text-[#30232B]">
      <header className="fixed inset-x-0 top-0 z-50 h-[68px] border-b border-[#E9DCE3] bg-white">
        <div className="mx-auto flex h-full max-w-[1600px] items-center gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open dashboard menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E8D9E1] text-[#6F5361] lg:hidden"
          >
            <Menu size={18} />
          </button>

          <Brand />

          <div className="ml-auto flex items-center gap-4">
            <Link
              to="/vendor-dashboard/manage-account"
              className="hidden w-[220px] rounded-lg px-2 py-1.5 transition-colors hover:bg-[#FAF6F8] md:block"
            >
              <span className="mb-1.5 flex items-center justify-between gap-3 text-[11px] text-[#8C7481]">
                <span>Profile completion</span>
                <strong className="font-semibold text-[#4D3743]">{completion}%</strong>
              </span>
              <span className="block h-1 overflow-hidden rounded-full bg-[#F0E4EA]">
                <span
                  className="block h-full rounded-full bg-[#D4145A] transition-[width] duration-500"
                  style={{ width: `${completion}%` }}
                />
              </span>
            </Link>

            <NotificationsMenu
              workspace={workspace}
              onRead={() =>
                updateWorkspace((current) => ({
                  ...current,
                  settings: {
                    ...current.settings,
                    notificationsSeenAt: new Date().toISOString(),
                  },
                }))
              }
            />

            <span className="hidden h-7 w-px bg-[#EDE2E8] md:block" />

            <Link
              to="/vendor-dashboard/manage-account"
              aria-label="Manage your account"
              className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4145A]"
            >
              <AccountAvatar profile={workspace.profile} />
            </Link>
          </div>
        </div>
      </header>

      <div className="fixed inset-x-0 top-[68px] z-40 h-11 border-b border-[#EEE3E8] bg-[#FFFBF9]/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1600px] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF0F5] text-[#D4145A]"
            aria-hidden="true"
          >
            <Store size={14} strokeWidth={1.9} />
          </span>
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="truncate text-[13px] font-semibold text-[#4A3541]"
              title={businessName}
            >
              {businessName}
            </span>
            <span className="hidden h-3.5 w-px shrink-0 bg-[#E6D7DF] sm:block" aria-hidden="true" />
            <span
              className="max-w-[45vw] truncate rounded-full bg-[#FFF0F5] px-2.5 py-1 text-[10px] font-semibold text-[#B83B67] sm:max-w-none"
              title={serviceCategory}
            >
              {serviceCategory}
            </span>
          </div>
        </div>
      </div>

      <aside className="fixed bottom-0 left-0 top-[112px] hidden w-[264px] border-r border-[#E9DCE3] bg-white lg:block">
        <SidebarContent
          activeKey={activeKey}
          onNavigate={() => {}}
          onLogout={() => setLogoutOpen(true)}
        />
      </aside>

      <main
        ref={contentRef}
        className="vendor-content-scroll fixed inset-x-0 bottom-0 top-[112px] overflow-y-auto overscroll-contain bg-white lg:left-[264px]"
      >
        <div className="mx-auto w-full max-w-[1360px] px-4 py-7 sm:px-6 sm:py-8 xl:px-9">
          {children}
        </div>
      </main>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <motion.button
              type="button"
              aria-label="Close dashboard menu"
              className="absolute inset-0 bg-[#2B1822]/40"
              onClick={() => setMobileOpen(false)}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 w-[min(290px,88vw)] border-r border-[#E9DCE3] bg-white shadow-[16px_0_45px_rgba(44,21,33,0.16)]"
              initial={prefersReducedMotion ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex h-[68px] items-center justify-between border-b border-[#EFE4EA] px-3">
                <Brand />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close dashboard menu"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8B7481] hover:bg-[#F7F1F5]"
                >
                  <X size={17} />
                </button>
              </div>
              <div className="h-[calc(100dvh_-_68px)]">
                <SidebarContent
                  activeKey={activeKey}
                  onNavigate={() => setMobileOpen(false)}
                  onLogout={() => {
                    setMobileOpen(false);
                    setLogoutOpen(true);
                  }}
                />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <Modal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Log out of your vendor account?"
        description="Your saved workspace will remain on this device. You can sign in again to continue managing your business."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setLogoutOpen(false)}>
              Stay signed in
            </Button>
            <Button variant="danger" onClick={confirmLogout}>
              <LogOut size={15} /> Log out
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-4 rounded-xl bg-[#FAF6F8] p-4">
          <AccountAvatar profile={workspace.profile} size="md" />
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-[#4B3541]">
              {workspace.profile.businessName || workspace.profile.fullName || "HarEvent vendor account"}
            </p>
            <p className="mt-1 truncate text-[12px] text-[#947D89]">
              {workspace.profile.email || workspace.profile.phone || "Business profile not completed"}
            </p>
          </div>
        </div>
      </Modal>

      <Toast toast={toast} />
    </div>
  );
}
