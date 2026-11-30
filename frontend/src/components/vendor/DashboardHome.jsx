import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, ChevronRight, Inbox } from "lucide-react";
import {
  formatCurrency,
  getProfileCompletion,
  getProfileTasks,
} from "./vendorDashboardData";
import { useVendorDashboard } from "./vendorDashboardStore";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  PageHeader,
  Panel,
  ProgressBar,
  SectionHeading,
} from "./VendorUI";

const inquiryTones = {
  New: "orange",
  Responded: "blue",
  Booked: "green",
  Archived: "gray",
};

const quickActions = [
  {
    title: "Complete your business profile",
    description: "Add your services, contact details, and operating location.",
    to: "/vendor-dashboard/manage-account",
  },
  {
    title: "Build your storefront",
    description: "Showcase your portfolio, packages, brochures, and FAQs.",
    to: "/vendor-dashboard/storefront",
  },
  {
    title: "Set bookings and availability",
    description: "Organize confirmed events and block unavailable dates.",
    to: "/vendor-dashboard/bookings",
  },
  {
    title: "Choose a membership plan",
    description: "Compare listing, visibility, inquiry, and support benefits.",
    to: "/vendor-dashboard/membership",
  },
];

export default function DashboardHome() {
  const { workspace } = useVendorDashboard();
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);
  const tasks = useMemo(
    () => getProfileTasks(workspace.profile, workspace.storefront),
    [workspace.profile, workspace.storefront],
  );
  const completion = getProfileCompletion(workspace.profile, workspace.storefront);
  const visibleTasks = showAll ? tasks : tasks.slice(0, 6);
  const completedTasks = tasks.filter((task) => task.complete).length;
  const newInquiries = workspace.inquiries.filter(
    (inquiry) => inquiry.status === "New",
  ).length;
  const bookedInquiries = workspace.inquiries.filter(
    (inquiry) => inquiry.status === "Booked",
  ).length;
  const confirmedBookings = workspace.bookings.filter((booking) =>
    ["Confirmed", "Completed"].includes(booking.status),
  ).length;
  const profileViews = Number(workspace.analytics?.profileViews || 0);
  const isNewWorkspace = completion === 0 && workspace.inquiries.length === 0;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={
          isNewWorkspace
            ? "Welcome to HarEvent. Complete your business profile to start receiving qualified customer inquiries."
            : "Here is the latest activity across your HarEvent business."
        }
        actions={
          <Button onClick={() => navigate("/vendor-dashboard/manage-account")}>
            {completion === 0 ? "Complete your profile" : "Manage profile"}
            <ArrowRight size={15} />
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Business summary">
        <Panel className="p-5">
          <p className="text-[12px] font-medium text-[#8D7683]">New inquiries</p>
          <p className="mt-2 text-[27px] font-semibold tracking-tight text-[#382830]">
            {newInquiries}
          </p>
          <p className="mt-2 text-[12px] text-[#A08A96]">Waiting for your response</p>
        </Panel>
        <Panel className="p-5">
          <p className="text-[12px] font-medium text-[#8D7683]">Profile views</p>
          <p className="mt-2 text-[27px] font-semibold tracking-tight text-[#382830]">
            {profileViews.toLocaleString("en-IN")}
          </p>
          <p className="mt-2 text-[12px] text-[#A08A96]">Saved workspace activity</p>
        </Panel>
        <Panel className="p-5">
          <p className="text-[12px] font-medium text-[#8D7683]">Confirmed bookings</p>
          <p className="mt-2 text-[27px] font-semibold tracking-tight text-[#382830]">
            {confirmedBookings + bookedInquiries}
          </p>
          <p className="mt-2 text-[12px] text-[#A08A96]">Across inquiries and calendar</p>
        </Panel>
      </section>

      {isNewWorkspace && (
        <Panel className="mt-5 p-5 sm:p-6">
          <SectionHeading
            title="Get your business ready"
            description="Complete these essentials in order to create a trustworthy, customer-facing presence."
            className="px-0 pb-5 pt-0"
          />
          <div className="grid gap-px overflow-hidden rounded-xl border border-[#EFE3E9] bg-[#EFE3E9] sm:grid-cols-2 xl:grid-cols-4">
            {quickActions.map((action, index) => (
              <Link
                key={action.title}
                to={action.to}
                className="group flex min-h-36 flex-col bg-white p-5 transition-colors hover:bg-[#FFFCFA]"
              >
                <span className="text-[11px] font-semibold text-[#B84A16]">0{index + 1}</span>
                <span className="mt-3 flex items-start justify-between gap-3 text-[14px] font-semibold leading-6 text-[#4A3541]">
                  {action.title}
                  <ArrowRight size={15} className="mt-1 shrink-0 text-[#B9A4AF] transition-colors group-hover:text-[#D95B1B]" />
                </span>
                <span className="mt-2 text-[12px] leading-5 text-[#927D88]">
                  {action.description}
                </span>
              </Link>
            ))}
          </div>
        </Panel>
      )}

      <Panel className="mt-5 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A08A96]">
              Profile completion
            </p>
            <h2 className="mt-2 text-[18px] font-semibold text-[#3D2D35]">
              Complete your vendor profile
            </h2>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-[#8D7683]">
              A complete profile helps customers understand your services and contact you with confidence.
            </p>
          </div>
          <p className="shrink-0 text-[30px] font-semibold tracking-tight text-[#B84A16]">
            {completion}%
          </p>
        </div>
        <ProgressBar value={completion} className="mt-5" />
        <div className="mt-3 flex flex-col gap-2 text-[12px] text-[#95808C] sm:flex-row sm:items-center sm:justify-between">
          <span>
            {completedTasks} of {tasks.length} steps completed
          </span>
          <Link
            to="/vendor-dashboard/manage-account"
            className="inline-flex items-center gap-1.5 font-semibold text-[#B84A16] hover:text-[#933A10]"
          >
            Continue profile <ArrowRight size={14} />
          </Link>
        </div>
      </Panel>

      <Panel className="mt-5">
        <SectionHeading
          title="Profile checklist"
          description="Finish the remaining details to improve your storefront."
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAll((current) => !current)}
            >
              {showAll ? "Show less" : "Show all"}
              <ChevronRight
                size={14}
                className={showAll ? "-rotate-90" : "rotate-90"}
              />
            </Button>
          }
        />
        <div className="grid sm:grid-cols-2">
          {visibleTasks.map((task) => (
            <Link
              key={task.id}
              to={task.to}
              className="group flex items-center gap-3 border-b border-[#F2E8ED] px-5 py-3.5 transition-colors hover:bg-[#FFFCFD] sm:px-6"
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  task.complete
                    ? "border-[#2DA66B] bg-[#2DA66B] text-white"
                    : "border-[#DCCBD4] bg-white"
                }`}
              >
                {task.complete && <Check size={11} strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-[#57414D]">
                  {task.label}
                </span>
                <span className="mt-0.5 block text-[11px] text-[#A08A96]">
                  {task.complete ? "Completed" : "Not completed"}
                </span>
              </span>
              <ChevronRight
                size={14}
                className="shrink-0 text-[#B9A4AF] transition-colors group-hover:text-[#D95B1B]"
              />
            </Link>
          ))}
        </div>
      </Panel>

      <Panel className="mt-5">
        <SectionHeading
          title="Recent inquiries"
          description="Keep new customer conversations moving."
          action={
            <Link
              to="/vendor-dashboard/inquiries"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#B84A16] hover:underline"
            >
              View all <ArrowRight size={14} />
            </Link>
          }
        />
        {workspace.inquiries.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No customer inquiries yet"
            description="Publish a complete storefront with clear services, portfolio photos, and contact options to start receiving requests."
            action={
              <Button variant="secondary" size="sm" onClick={() => navigate("/vendor-dashboard/storefront")}>
                Build your storefront <ArrowRight size={14} />
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-[#F3E9EE]">
            {workspace.inquiries.slice(0, 3).map((inquiry) => (
              <Link
                key={inquiry.id}
                to="/vendor-dashboard/inquiries"
                className="group flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-[#FFFCFD] sm:flex-row sm:items-center sm:px-6"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar name={inquiry.name} size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[13px] font-semibold text-[#4A3541]">
                        {inquiry.name}
                      </p>
                      <Badge tone={inquiryTones[inquiry.status]}>{inquiry.status}</Badge>
                    </div>
                    <p className="mt-1 truncate text-[12px] text-[#97818D]">
                      {inquiry.event} · {inquiry.guests} guests · {inquiry.date}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-[13px] font-semibold text-[#B84A16]">
                    {formatCurrency(inquiry.budget)}
                  </span>
                  <span className="text-[12px] font-medium text-[#9B8591] group-hover:text-[#B84A16]">
                    View
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
