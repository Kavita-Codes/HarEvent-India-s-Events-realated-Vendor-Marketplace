import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  Coins,
  Gift,
  Image,
  Megaphone,
  Plus,
  Sparkles,
  Store,
  UserPlus,
} from "lucide-react";
import { Reveal } from "../MainAnimation";
import { coinRewards, getProfileCompletion } from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Badge, Button, EmptyState, Modal, PageHeader, Panel, ProgressBar, SectionHeading } from "./VendorUI";

const rewardIcons = { ads: Megaphone, storefront: Store, account: BadgeCheck };

export default function EbCoins() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const [selectedReward, setSelectedReward] = useState(null);
  const completion = getProfileCompletion(workspace.profile, workspace.storefront);
  const today = new Date().toISOString().slice(0, 10);
  const checkedInToday = workspace.lastCheckIn === today;
  const claimedTasks = workspace.claimedCoinTasks || [];
  const earnedCoins = workspace.coinTransactions.filter((transaction) => transaction.amount > 0).reduce((total, transaction) => total + transaction.amount, 0);
  const redeemedCoins = Math.abs(workspace.coinTransactions.filter((transaction) => transaction.amount < 0).reduce((total, transaction) => total + transaction.amount, 0));

  const earnTasks = useMemo(() => [
    { id: "profile", title: "Complete your business profile", description: "Reach 100% profile strength", reward: 250, icon: BadgeCheck, progress: completion, eligible: completion >= 100 },
    { id: "storefront", title: "Publish your storefront", description: "Make your business visible to customers", reward: 150, icon: Store, progress: workspace.storefront.isPublished ? 100 : 60, eligible: workspace.storefront.isPublished },
    { id: "portfolio", title: "Add 3 portfolio photos", description: "Showcase more of your best work", reward: 100, icon: Image, progress: Math.min(100, (workspace.storefront.gallery.length / 3) * 100), eligible: workspace.storefront.gallery.length >= 3 },
    { id: "referral", title: "Refer your first vendor", description: "Grow your partner network", reward: 200, icon: UserPlus, progress: workspace.referral.referred.length ? 100 : 0, eligible: workspace.referral.referred.length > 0 },
  ], [completion, workspace.storefront, workspace.referral.referred.length]);

  function checkIn() {
    if (checkedInToday) return;
    updateWorkspace((current) => ({ ...current, coins: current.coins + 25, lastCheckIn: today, coinTransactions: [{ id: `coin-${Date.now()}`, title: "Daily partner check-in", amount: 25, type: "Earned", date: "Today" }, ...(current.coinTransactions || [])] }));
    notify("Daily check-in complete. 25 EB Coins added.");
  }

  function claimTask(task) {
    if (!task.eligible || claimedTasks.includes(task.id)) return;
    updateWorkspace((current) => ({
      ...current,
      coins: current.coins + task.reward,
      claimedCoinTasks: [...(current.claimedCoinTasks || []), task.id],
      coinTransactions: [{ id: `coin-${Date.now()}`, title: task.title, amount: task.reward, type: "Earned", date: "Today" }, ...(current.coinTransactions || [])],
    }));
    notify(`${task.reward} EB Coins added to your balance.`);
  }

  function redeemReward() {
    if (!selectedReward) return;
    if (workspace.coins < selectedReward.cost) {
      notify("You need more EB Coins to redeem this reward.", "error");
      return;
    }
    updateWorkspace((current) => ({
      ...current,
      coins: current.coins - selectedReward.cost,
      coinTransactions: [{ id: `coin-${Date.now()}`, title: selectedReward.title, amount: -selectedReward.cost, type: "Redeemed", date: "Today" }, ...(current.coinTransactions || [])],
    }));
    notify("Reward request recorded in your coin history.");
    setSelectedReward(null);
  }

  return (
    <div>
      <PageHeader eyebrow="Partner rewards" title="EB Coin" description="Earn coins for growing your business, then redeem them for visibility and exclusive partner benefits." actions={<Button variant="secondary" onClick={checkIn} disabled={checkedInToday}><CalendarCheck size={15} />{checkedInToday ? "Checked in today" : "Daily check-in · +25"}</Button>} />

      <Reveal>
        <Panel className="relative mb-6 overflow-hidden bg-gradient-to-br from-[#FFF8E8] via-[#FFFCF5] to-white p-6 sm:p-8">
          <span className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#FFD27A]/25 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-5"><span className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-[#F5BD46] to-[#DE8B1D] text-white shadow-[0_14px_32px_rgba(205,139,29,0.22)]"><Coins size={37} /><span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#D79B27] shadow-sm"><Sparkles size={14} /></span></span><div><p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#B28B48]">Available balance</p><p className="mt-1 text-[42px] font-bold leading-none tracking-tight text-[#4C3825]">{workspace.coins}<span className="ml-2 text-[14px] font-medium text-[#B39976]">EB Coins</span></p><p className="mt-2 text-[12px] text-[#A18B70]">Coins never expire while your partner account is active.</p></div></div><div className="grid grid-cols-2 gap-3 sm:w-[300px]"><div className="rounded-2xl border border-[#F0E2C8] bg-white/70 p-4"><p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#AA9170]"><ArrowDownLeft size={12} /> Earned</p><p className="mt-2 text-[23px] font-bold text-[#5A432C]">{earnedCoins}</p></div><div className="rounded-2xl border border-[#F0E2C8] bg-white/70 p-4"><p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#AA9170]"><ArrowUpRight size={12} /> Redeemed</p><p className="mt-2 text-[23px] font-bold text-[#5A432C]">{redeemedCoins}</p></div></div></div>
        </Panel>
      </Reveal>

      <div className="grid items-start gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <Reveal delay={0.04}>
            <Panel>
              <SectionHeading icon={Plus} title="Ways to earn" description="Complete meaningful actions to build your coin balance." />
              <div className="divide-y divide-[#F3E8EE]">{earnTasks.map((task) => { const claimed = claimedTasks.includes(task.id); return <div key={task.id} className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:px-6"><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${task.eligible ? "bg-[#FFF7E3] text-[#B47C17]" : "bg-[#FFF0F5] text-[#D4145A]"}`}><task.icon size={20} /></span><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="text-[13px] font-semibold text-[#513944]">{task.title}</p><Badge tone="gold">+{task.reward}</Badge></div><p className="mt-1 text-[11px] text-[#9E8591]">{task.description}</p><ProgressBar value={task.progress} className="mt-3 max-w-md" tone={task.eligible ? "green" : "brand"} /></div><Button size="sm" variant={claimed ? "secondary" : task.eligible ? "primary" : "secondary"} disabled={claimed || !task.eligible} onClick={() => claimTask(task)}>{claimed ? <><Check size={13} /> Claimed</> : task.eligible ? "Claim coins" : `${Math.round(task.progress)}%`}</Button></div>; })}</div>
            </Panel>
          </Reveal>

          <Reveal delay={0.07}>
            <Panel>
              <SectionHeading icon={Coins} title="Coin activity" description="Your latest earnings and redemptions." />
              {workspace.coinTransactions.length === 0 ? <EmptyState icon={Coins} title="No coin activity yet" description="Complete your daily check-in or finish a profile task to start earning EB Coins." /> : <div className="divide-y divide-[#F3E8EE]">{workspace.coinTransactions.slice(0, 12).map((transaction) => <div key={transaction.id} className="flex items-center gap-3 px-5 py-4 sm:px-6"><span className={`flex h-9 w-9 items-center justify-center rounded-full ${transaction.amount > 0 ? "bg-[#EAF8F0] text-[#238B52]" : "bg-[#FFF0F5] text-[#D4145A]"}`}>{transaction.amount > 0 ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</span><div className="min-w-0 flex-1"><p className="truncate text-[12px] font-medium text-[#5B424F]">{transaction.title}</p><p className="mt-0.5 text-[10px] text-[#A38D98]">{transaction.type} · {transaction.date}</p></div><span className={`text-[13px] font-bold ${transaction.amount > 0 ? "text-[#238B52]" : "text-[#D4145A]"}`}>{transaction.amount > 0 ? "+" : ""}{transaction.amount}</span></div>)}</div>}
            </Panel>
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <Panel>
            <SectionHeading icon={Gift} title="Redeem rewards" description="Put your coins to work on your next stage of growth." />
            <div className="space-y-3 p-5 sm:p-6">{coinRewards.map((reward) => { const Icon = rewardIcons[reward.icon] || Gift; const affordable = workspace.coins >= reward.cost; return <div key={reward.id} className="rounded-2xl border border-[#F0E2E9] bg-[#FFFCFD] p-4"><div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF7E3] text-[#B27A14]"><Icon size={18} /></span><div className="min-w-0 flex-1"><p className="text-[13px] font-semibold text-[#513944]">{reward.title}</p><p className="mt-1 text-[11px] text-[#9E8792]">{reward.description}</p><div className="mt-3 flex items-center justify-between"><span className="flex items-center gap-1.5 text-[13px] font-bold text-[#AA7716]"><Coins size={14} />{reward.cost}</span><Button size="sm" variant={affordable ? "primary" : "secondary"} onClick={() => setSelectedReward(reward)}>{affordable ? "Redeem" : "Keep earning"}</Button></div></div></div></div>; })}</div>
          </Panel>
        </Reveal>
      </div>

      <Modal open={Boolean(selectedReward)} onClose={() => setSelectedReward(null)} title="Redeem your reward" description="Your coin balance will be updated when you confirm." size="sm" footer={<><Button variant="secondary" onClick={() => setSelectedReward(null)}>Cancel</Button><Button onClick={redeemReward} disabled={!selectedReward || workspace.coins < selectedReward.cost}><Gift size={15} /> Confirm redemption</Button></>}>
        {selectedReward && <div className="rounded-2xl bg-[#FFF9EC] p-5"><p className="text-[16px] font-bold text-[#5A432C]">{selectedReward.title}</p><p className="mt-2 text-[12px] leading-5 text-[#A08A6E]">{selectedReward.description}</p><div className="mt-5 flex items-center justify-between border-t border-[#EFE0C4] pt-4 text-[13px]"><span className="text-[#9B8568]">Reward cost</span><strong className="flex items-center gap-1.5 text-[#A87517]"><Coins size={15} />{selectedReward.cost} coins</strong></div><div className="mt-2 flex items-center justify-between text-[13px]"><span className="text-[#9B8568]">Balance after redemption</span><strong className="text-[#5A432C]">{Math.max(0, workspace.coins - selectedReward.cost)} coins</strong></div></div>}
      </Modal>
    </div>
  );
}
