import { useState } from "react";
import {
  ArrowRight,
  Check,
  Coins,
  Copy,
  Gift,
  Link2,
  Send,
  Share2,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { Reveal } from "../MainAnimation";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Avatar, Badge, Button, PageHeader, Panel, ProgressBar, SectionHeading } from "./VendorUI";

export default function Referral() {
  const { workspace, notify } = useVendorDashboard();
  const [copied, setCopied] = useState(false);
  const code = workspace.referral.code;
  const shareUrl = `${window.location.origin}/signup?form=vendor&ref=${code}`;
  const activeReferrals = workspace.referral.referred.filter((referral) => referral.status === "Active").length;
  const earnedCoins = workspace.referral.referred.reduce((total, referral) => total + Number(referral.reward || 0), 0);

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      return true;
    } catch {
      notify("Copy was blocked by your browser. Select the code manually.", "error");
      return false;
    }
  }

  async function copyCode() {
    const success = await copyText(code);
    if (success) {
      setCopied(true);
      notify("Referral code copied to your clipboard.");
      window.setTimeout(() => setCopied(false), 2200);
    }
  }

  async function shareReferral() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Grow with HarEvent", text: `Join me on HarEvent using referral code ${code}.`, url: shareUrl });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    const success = await copyText(shareUrl);
    if (success) notify("Referral link copied. Share it with your vendor network.");
  }

  return (
    <div>
      <PageHeader eyebrow="Partner growth" title="Referral" description="Invite other event professionals to HarEvent and unlock rewards as your network grows." actions={<Button onClick={shareReferral}><Share2 size={15} /> Share referral</Button>} />

      <Reveal>
        <Panel className="relative mb-6 overflow-hidden bg-gradient-to-br from-[#702044] via-[#A52252] to-[#DD663B] p-6 text-white sm:p-8">
          <span className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full bg-[#FFB568]/20 blur-3xl" />
          <span className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#D4145A]/30 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div><Badge tone="gold" className="bg-white/10 text-[#FFDA94] ring-white/15"><Gift size={12} /> Give & grow</Badge><h2 className="mt-4 max-w-2xl font-playfair text-[30px] font-bold leading-tight sm:text-[34px]">Great events start with a strong network.</h2><p className="mt-3 max-w-xl text-[13px] leading-6 text-white/65">Share your code with vendors you trust. When they join and activate their profile, you both move closer to exclusive partner rewards.</p><div className="mt-6 flex flex-col gap-3 sm:flex-row"><button type="button" onClick={copyCode} className="group flex h-14 min-w-[250px] items-center justify-between gap-5 rounded-xl border border-dashed border-white/30 bg-white/10 px-5 text-left transition hover:bg-white/15"><span><span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-white/50">Your referral code</span><span className="mt-1 block text-[20px] font-bold tracking-[0.12em]">{code}</span></span><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">{copied ? <Check size={16} /> : <Copy size={16} />}</span></button><Button variant="secondary" onClick={shareReferral} className="border-white/15 bg-white/10 text-white hover:bg-white/15"><Send size={15} /> Invite a vendor</Button></div></div>
            <div className="relative hidden h-52 w-52 items-center justify-center lg:flex" aria-hidden="true"><div className="absolute h-44 w-44 rounded-full border border-white/10" /><div className="absolute h-32 w-32 rounded-full bg-white/5" /><div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10 text-[#FFDA94] ring-1 ring-white/15 backdrop-blur"><Gift size={45} /></div><span className="absolute right-1 top-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFD27A] text-[#85520E] shadow-lg"><Coins size={21} /></span><span className="absolute bottom-4 left-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"><Sparkles size={18} /></span></div>
          </div>
        </Panel>
      </Reveal>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[{ icon: UserPlus, label: "Vendors invited", value: workspace.referral.referred.length, tone: "pink" }, { icon: Check, label: "Active partners", value: activeReferrals, tone: "green" }, { icon: Coins, label: "Coins earned", value: earnedCoins, tone: "gold" }, { icon: Trophy, label: "Next milestone", value: `${activeReferrals}/5`, tone: "orange" }].map((item) => <Panel key={item.label} className="p-4 sm:p-5"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone === "pink" ? "bg-[#FFF0F5] text-[#D4145A]" : item.tone === "green" ? "bg-[#EAF8F0] text-[#238B52]" : item.tone === "gold" ? "bg-[#FFF7E2] text-[#AE7B19]" : "bg-[#FFF3EA] text-[#DD6727]"}`}><item.icon size={18} /></span><p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[#A08A95]">{item.label}</p><p className="mt-1 text-[25px] font-bold text-[#402C37]">{item.value}</p></Panel>)}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <Reveal delay={0.05}>
          <Panel>
            <SectionHeading icon={Users} title="Your referral network" description="Track vendors who joined through your link." action={<Badge tone="pink">{workspace.referral.referred.length} joined</Badge>} />
            <div className="divide-y divide-[#F3E8EE]">
              {workspace.referral.referred.map((referral) => <div key={referral.name} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6"><Avatar name={referral.name} size="sm" /><div className="min-w-0 flex-1"><p className="text-[13px] font-semibold text-[#523A47]">{referral.name}</p><p className="mt-1 text-[11px] text-[#9D8591]">{referral.city} · Joined {referral.date}</p></div><div className="flex items-center gap-3"><span className="text-[12px] font-bold text-[#B07A16]">+{referral.reward} coins</span><Badge tone={referral.status === "Active" ? "green" : "blue"}>{referral.status}</Badge></div></div>)}
            </div>
            <div className="border-t border-[#F3E8EE] bg-[#FFFCFD] px-5 py-4 sm:px-6"><p className="text-[11px] leading-5 text-[#A08A95]">Rewards are credited after the referred vendor completes verification and activates their storefront.</p></div>
          </Panel>
        </Reveal>

        <div className="space-y-6">
          <Reveal delay={0.08}>
            <Panel className="p-5 sm:p-6">
              <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF7E3] text-[#B27B14]"><Trophy size={21} /></span><div><h3 className="text-[15px] font-semibold text-[#513744]">Network milestone</h3><p className="mt-0.5 text-[11px] text-[#A18A96]">5 active partner referrals</p></div></div>
              <div className="mt-5 flex items-end justify-between"><span className="text-[27px] font-bold text-[#402B36]">{activeReferrals}<span className="text-[15px] text-[#AA919D]"> / 5</span></span><Badge tone="gold">500 bonus coins</Badge></div>
              <ProgressBar value={(activeReferrals / 5) * 100} className="mt-3" />
              <p className="mt-3 text-[11px] leading-5 text-[#9E8490]">Invite {Math.max(0, 5 - activeReferrals)} more active partner{5 - activeReferrals === 1 ? "" : "s"} to unlock the milestone reward.</p>
            </Panel>
          </Reveal>

          <Reveal delay={0.1}>
            <Panel className="p-5 sm:p-6">
              <h3 className="text-[15px] font-semibold text-[#513744]">How it works</h3>
              <ol className="mt-5 space-y-5">{["Share your unique referral link", "Your vendor joins and verifies their account", "Both partners earn rewards after activation"].map((step, index) => <li key={step} className="relative flex gap-3">{index < 2 && <span className="absolute left-4 top-8 h-7 w-px bg-[#EDDCE4]" />}<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF0F5] text-[12px] font-bold text-[#D4145A]">{index + 1}</span><p className="pt-1 text-[12px] leading-5 text-[#836A77]">{step}</p></li>)}</ol>
              <button type="button" onClick={shareReferral} className="mt-6 inline-flex items-center gap-2 text-[13px] font-bold text-[#D4145A] hover:gap-3">Copy your invite link <Link2 size={14} /><ArrowRight size={14} /></button>
            </Panel>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
