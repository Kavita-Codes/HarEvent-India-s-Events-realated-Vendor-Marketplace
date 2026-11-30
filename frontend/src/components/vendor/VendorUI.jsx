import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CheckCircle2, Inbox, Search, X } from "lucide-react";

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

const buttonStyles = {
  primary: "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-sm hover:brightness-105",
  secondary: "border border-[#E5D6DE] bg-white text-[#604B56] hover:border-[#D95B1B]/35 hover:bg-[#FFF9F5] hover:text-[#B84A16]",
  soft: "bg-[#FFF1E8] text-[#B84A16] hover:bg-[#FCE4D6]",
  ghost: "text-[#7E6974] hover:bg-[#FFF5EF] hover:text-[#B84A16]",
  danger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
  dark: "bg-[#30232B] text-white hover:bg-[#493640]",
};

const buttonSizes = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-10 px-4 text-[13px]",
  lg: "h-11 px-5 text-[14px]",
};

export function Button({ children, variant = "primary", size = "md", className = "", type = "button", ...props }) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95B1B] disabled:pointer-events-none disabled:opacity-45",
        buttonStyles[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Panel({ children, className = "", as: Component = "section", ...props }) {
  return (
    <Component
      className={cx("rounded-xl border border-[#E9DCE3] bg-white", className)}
      {...props}
    >
      {children}
    </Component>
  );
}

export function PageHeader({ eyebrow, title, description, actions, className = "" }) {
  return (
    <header className={cx("mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div>
        {eyebrow && <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#C51253]">{eyebrow}</p>}
        <h1 className="font-playfair text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#30232B] sm:text-[30px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[#8A7580]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  );
}

export function SectionHeading({ title, description, action, icon: Icon, className = "" }) {
  return (
    <div className={cx("flex flex-col gap-3 border-b border-[#F4E9EE] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6", className)}>
      <div className="flex items-start gap-3">
        {Icon && (
          <Icon size={17} strokeWidth={1.8} className="mt-0.5 shrink-0 text-[#C51253]" />
        )}
        <div>
          <h2 className="text-[16px] font-semibold text-[#3D2D35]">{title}</h2>
          {description && <p className="mt-1 text-[13px] leading-5 text-[#927E88]">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

const badgeStyles = {
  pink: "bg-[#FFF0F5] text-[#C51253] ring-[#F7D5E2]",
  orange: "bg-[#FFF3EB] text-[#D86419] ring-[#FADBC8]",
  green: "bg-[#EBF8F0] text-[#188B4B] ring-[#CDEBD9]",
  blue: "bg-[#EDF4FF] text-[#3566B8] ring-[#D5E4FA]",
  gray: "bg-[#F4F2F3] text-[#786A71] ring-[#E5E0E2]",
  red: "bg-[#FFF0F0] text-[#C53B3B] ring-[#F5D1D1]",
  gold: "bg-[#FFF8E6] text-[#9A6A0B] ring-[#F3E1AE]",
};

export function Badge({ children, tone = "gray", className = "" }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset", badgeStyles[tone], className)}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, className = "", tone = "brand" }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  const fill = tone === "green" ? "bg-[#2DA66B]" : tone === "orange" ? "bg-[#D95B1B]" : "bg-[#D95B1B]";

  return (
    <div className={cx("h-1.5 overflow-hidden rounded-full bg-[#F1E6EC]", className)} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={safeValue}>
      <motion.div
        className={cx("h-full rounded-full", fill)}
        initial={false}
        animate={{ width: `${safeValue}%` }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

export function Avatar({ name, src, size = "md", className = "" }) {
  const sizes = { sm: "h-9 w-9 text-[12px]", md: "h-11 w-11 text-[14px]", lg: "h-16 w-16 text-[20px]", xl: "h-20 w-20 text-[26px]" };
  const initials = name?.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "HV";

  return (
    <span className={cx("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#D95B1B] font-semibold text-white ring-2 ring-white", sizes[size], className)}>
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : initials}
    </span>
  );
}

export function Field({ label, hint, error, required, children, className = "" }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-2 flex items-center gap-1 text-[13px] font-semibold text-[#59444F]">
        {label}
        {required && <span className="text-[#D4145A]" aria-hidden="true">*</span>}
      </span>
      {children}
      {error ? <span className="mt-1.5 block text-[12px] text-red-600">{error}</span> : hint ? <span className="mt-1.5 block text-[12px] text-[#9A8791]">{hint}</span> : null}
    </label>
  );
}

export const inputClass = "h-11 w-full rounded-xl border border-[#E9D9E1] bg-[#FFFCFD] px-3.5 text-[14px] text-[#493640] outline-none transition placeholder:text-[#B29FA8] focus:border-[#D4145A] focus:bg-white focus:ring-3 focus:ring-[#D4145A]/10";

export function Toggle({ checked, onChange, label, description, disabled = false }) {
  const id = useId();

  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <label htmlFor={id} className="block cursor-pointer text-[14px] font-medium text-[#514049]">{label}</label>
        {description && <p className="mt-1 text-[12px] leading-5 text-[#95818C]">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx("relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95B1B]", checked ? "bg-[#D95B1B]" : "bg-[#DED5DA]", disabled && "opacity-50")}
      >
        <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform", checked ? "translate-x-[22px]" : "translate-x-0.5")} />
      </button>
    </div>
  );
}

export function Tabs({ tabs, active, onChange, className = "" }) {
  return (
    <div className={cx("hide-scrollbar flex gap-1 overflow-x-auto rounded-xl bg-[#F8F3F6] p-1", className)} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={active === tab.value}
          onClick={() => onChange(tab.value)}
          className={cx(
            "relative flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition",
            active === tab.value ? "bg-white text-[#D4145A] shadow-sm" : "text-[#8B7682] hover:text-[#5D4652]",
          )}
        >
          {tab.label}
          {typeof tab.count === "number" && <span className={cx("rounded-full px-1.5 py-0.5 text-[10px]", active === tab.value ? "bg-[#FFF0F5]" : "bg-[#EEE7EB]")}>{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search", className = "" }) {
  return (
    <label className={cx("relative block", className)}>
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A28E99]" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cx(inputClass, "pl-10")}
      />
    </label>
  );
}

export function MetricCard({ icon: Icon, label, value, detail, className = "" }) {
  return (
    <Panel className={cx("p-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-medium text-[#8D7683]">{label}</p>
        {Icon && <Icon size={17} strokeWidth={1.8} className="shrink-0 text-[#B14A72]" />}
      </div>
      <p className="mt-2 text-[25px] font-semibold tracking-tight text-[#382830]">{value}</p>
      {detail && <p className="mt-3 border-t border-[#F3E8EE] pt-3 text-[12px] text-[#917B87]">{detail}</p>}
    </Panel>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF3F7] text-[#D4145A]"><Icon size={24} /></span>
      <h3 className="text-[16px] font-semibold text-[#493640]">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-[13px] leading-6 text-[#927D88]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, description, children, footer, size = "md" }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") onCloseRef.current();
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const sizes = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl", xl: "max-w-5xl" };

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-[#2A1721]/45 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <motion.button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className={cx("relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/60 bg-white shadow-[0_30px_90px_rgba(42,23,33,0.28)] sm:rounded-3xl", sizes[size])}
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#F2E7EC] px-5 py-5 sm:px-6">
          <div>
            <h2 id={titleId} className="text-[19px] font-bold text-[#3B2933]">{title}</h2>
            {description && <p className="mt-1 text-[13px] leading-5 text-[#907A85]">{description}</p>}
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close dialog" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F2F5] text-[#897580] transition hover:bg-[#FCE7EF] hover:text-[#D4145A]"><X size={18} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#F2E7EC] bg-[#FFFCFD] px-5 py-4 sm:px-6">{footer}</footer>}
      </motion.div>
    </div>,
    document.body,
  );
}

export function Toast({ toast }) {
  return (
    <div aria-live="polite" aria-atomic="true" className="pointer-events-none fixed right-4 top-4 z-[150] sm:right-6 sm:top-6">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border border-[#EEDCE4] bg-white px-4 py-3.5 shadow-[0_18px_45px_rgba(52,25,38,0.16)]"
          >
            <span className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", toast.tone === "error" ? "bg-red-50 text-red-600" : "bg-[#EAF8F0] text-[#208A51]")}>
              {toast.tone === "error" ? <X size={16} /> : <CheckCircle2 size={17} />}
            </span>
            <p className="text-[13px] font-medium leading-5 text-[#57424D]">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CheckMark({ checked }) {
  return (
    <span className={cx("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition", checked ? "border-[#2DA66B] bg-[#2DA66B] text-white" : "border-[#DCCDD4] bg-white text-transparent")}>
      <Check size={12} strokeWidth={3} />
    </span>
  );
}
