import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Download,
  Eye,
  IndianRupee,
  MessageSquare,
  MousePointerClick,
} from "lucide-react";
import {
  formatCurrency,
  getProfileCompletion,
  getStorefrontScore,
} from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Link } from "react-router-dom";
import {
  Badge,
  Button,
  MetricCard,
  PageHeader,
  Panel,
  ProgressBar,
  SectionHeading,
} from "./VendorUI";

export default function Analytics() {
  const { workspace, notify } = useVendorDashboard();
  const inquiries = workspace.inquiries;
  const responded = inquiries.filter((inquiry) => ["Responded", "Booked"].includes(inquiry.status)).length;
  const booked = inquiries.filter((inquiry) => inquiry.status === "Booked").length;
  const archived = inquiries.filter((inquiry) => inquiry.status === "Archived").length;
  const conversion = inquiries.length ? Math.round((booked / inquiries.length) * 100) : 0;
  const pipelineValue = inquiries
    .filter((inquiry) => inquiry.status !== "Archived")
    .reduce((total, inquiry) => total + Number(inquiry.budget || 0), 0);
  const bookingRevenue = workspace.bookings
    .filter((booking) => ["Confirmed", "Completed"].includes(booking.status))
    .reduce((total, booking) => total + Number(booking.amount || 0), 0);
  const profileViews = Number(workspace.analytics?.profileViews || 0);
  const whatsappClicks = Number(workspace.analytics?.whatsappClicks || 0);
  const phoneClicks = Number(workspace.analytics?.phoneClicks || 0);
  const profileCompletion = getProfileCompletion(workspace.profile, workspace.storefront);
  const storefrontScore = getStorefrontScore(workspace.profile, workspace.storefront);
  const impressions = workspace.campaigns.reduce((total, campaign) => total + Number(campaign.impressions || 0), 0);
  const clicks = workspace.campaigns.reduce((total, campaign) => total + Number(campaign.clicks || 0), 0);
  const ctr = impressions ? ((clicks / impressions) * 100).toFixed(2) : "0.00";

  const inquiryStages = [
    { label: "New inquiries", value: inquiries.length - responded - booked - archived, tone: "orange" },
    { label: "In conversation", value: responded, tone: "blue" },
    { label: "Booked", value: booked, tone: "green" },
    { label: "Archived", value: archived, tone: "gray" },
  ];

  function exportReport() {
    const rows = [
      ["HarEvent vendor analytics", "Value"],
      ["Profile views", profileViews],
      ["WhatsApp clicks", whatsappClicks],
      ["Phone clicks", phoneClicks],
      ["Total inquiries", inquiries.length],
      ["Booked inquiries", booked],
      ["Inquiry conversion rate", `${conversion}%`],
      ["Active pipeline value", pipelineValue],
      ["Booking revenue", bookingRevenue],
      ["Campaign impressions", impressions],
      ["Campaign clicks", clicks],
      ["Campaign click-through rate", `${ctr}%`],
      ["Profile completion", `${profileCompletion}%`],
      ["Storefront quality", `${storefrontScore}%`],
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "harevent-vendor-analytics.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Analytics report exported as CSV.");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Business performance"
        title="Analytics"
        description="Understand your inquiry funnel, customer activity, campaign delivery, and storefront readiness."
        actions={
          <>
            <Badge tone="gold">Analytics dashboard</Badge>
            <Button variant="secondary" onClick={exportReport}><Download size={15} /> Export report</Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard icon={Eye} label="Profile views" value={profileViews.toLocaleString("en-IN")} detail="Saved workspace activity" />
        <MetricCard icon={MessageSquare} label="Total inquiries" value={inquiries.length} detail={`${responded} conversations started`} />
        <MetricCard icon={CheckCircle2} label="Booked inquiries" value={booked} detail={`${conversion}% inquiry conversion`} />
        <MetricCard icon={IndianRupee} label="Booking value" value={formatCurrency(bookingRevenue)} detail="Confirmed and completed bookings" />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Panel>
          <SectionHeading
            icon={BarChart3}
            title="Inquiry funnel"
            description="Track how customer requests move from first contact to confirmed business."
            action={<Badge tone="orange">{formatCurrency(pipelineValue)} pipeline</Badge>}
          />
          <div className="space-y-5 p-5 sm:p-6">
            {inquiryStages.map((stage) => {
              const percentage = inquiries.length ? Math.round((stage.value / inquiries.length) * 100) : 0;
              return (
                <div key={stage.label}>
                  <div className="mb-2 flex items-center justify-between gap-4 text-[12px]">
                    <span className="font-medium text-[#6B505E]">{stage.label}</span>
                    <span className="font-semibold text-[#4A3541]">{stage.value} <span className="font-normal text-[#A08A96]">· {percentage}%</span></span>
                  </div>
                  <ProgressBar value={percentage} tone={stage.tone === "green" ? "green" : stage.tone === "orange" ? "orange" : "brand"} />
                </div>
              );
            })}
            {inquiries.length === 0 && (
              <div className="rounded-xl border border-[#EFE3E9] bg-[#FCF9FA] px-4 py-5 text-center text-[12px] leading-6 text-[#927D88]">
                No inquiry activity has been recorded yet. A complete, published storefront helps customers find and contact you.
              </div>
            )}
          </div>
        </Panel>

        <Panel>
          <SectionHeading title="Customer contact activity" description="Public profile interaction will appear here when analytics is connected." />
          <div className="divide-y divide-[#F3E9EE] px-5 sm:px-6">
            {[
              { label: "Profile views", value: profileViews },
              { label: "WhatsApp clicks", value: whatsappClicks },
              { label: "Phone clicks", value: phoneClicks },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 py-4">
                <span className="text-[13px] text-[#735A67]">{item.label}</span>
                <span className="text-[16px] font-semibold text-[#4A3541]">{item.value.toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
          <div className="mx-5 mb-5 rounded-xl bg-[#FFF9F5] p-4 text-[11px] leading-5 text-[#927986] sm:mx-6">
            These values are currently stored locally. Live search impressions and public profile events require backend analytics integration.
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <Panel>
          <SectionHeading title="Storefront readiness" description="Improve these areas to turn more profile visits into inquiries." />
          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <div className="mb-2 flex items-center justify-between text-[12px]"><span className="text-[#735A67]">Profile completion</span><strong className="text-[#4A3541]">{profileCompletion}%</strong></div>
              <ProgressBar value={profileCompletion} />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-[12px]"><span className="text-[#735A67]">Storefront quality</span><strong className="text-[#4A3541]">{storefrontScore}%</strong></div>
              <ProgressBar value={storefrontScore} />
            </div>
            <dl className="grid grid-cols-2 gap-3">
              {[
                ["Portfolio photos", workspace.storefront.gallery.length],
                ["Service packages", workspace.storefront.packages.length],
                ["Published", workspace.storefront.isPublished ? "Yes" : "No"],
                ["Brochures", workspace.storefront.brochures.length],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[#F8F3F6] p-4"><dt className="text-[10px] uppercase tracking-wide text-[#A08A96]">{label}</dt><dd className="mt-1 text-[16px] font-semibold text-[#4A3541]">{value}</dd></div>
              ))}
            </dl>
            <Link to="/vendor-dashboard/storefront" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#B84A16] hover:underline">Improve your storefront <ArrowRight size={14} /></Link>
          </div>
        </Panel>

        <Panel>
          <SectionHeading title="Campaign performance" description="Combined delivery across locally saved advertising campaigns." action={<Link to="/vendor-dashboard/ad-management" className="text-[12px] font-semibold text-[#B84A16] hover:underline">Manage ads</Link>} />
          <div className="grid grid-cols-3 gap-px bg-[#EFE3E9]">
            {[
              ["Impressions", impressions.toLocaleString("en-IN")],
              ["Clicks", clicks.toLocaleString("en-IN")],
              ["Click-through rate", `${ctr}%`],
            ].map(([label, value]) => (
              <div key={label} className="bg-white p-4 sm:p-5"><p className="text-[10px] uppercase tracking-wide text-[#A08A96]">{label}</p><p className="mt-2 text-[19px] font-semibold text-[#4A3541]">{value}</p></div>
            ))}
          </div>
          <div className="flex items-start gap-3 px-5 py-5 sm:px-6"><MousePointerClick size={17} className="mt-0.5 shrink-0 text-[#B84A16]" /><p className="text-[12px] leading-6 text-[#927D88]">Campaign records are planning data until live advertising delivery is connected. No spend or impressions are generated automatically.</p></div>
        </Panel>
      </div>
    </div>
  );
}
