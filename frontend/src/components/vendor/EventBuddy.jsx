import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  MapPin,
  MessageSquare,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { Reveal } from "../MainAnimation";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Avatar, Badge, Button, CheckMark, inputClass, Modal, PageHeader, Panel, ProgressBar, SectionHeading } from "./VendorUI";

export default function EventBuddy() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const [selectedEventId, setSelectedEventId] = useState(workspace.buddyEvents[0]?.id || null);
  const [taskInput, setTaskInput] = useState("");
  const [messageOpen, setMessageOpen] = useState(false);
  const [message, setMessage] = useState("");
  const selectedEvent = workspace.buddyEvents.find((event) => event.id === selectedEventId) || workspace.buddyEvents[0];
  const totalTasks = workspace.buddyEvents.reduce((total, event) => total + event.tasks.length, 0);
  const completedTasks = workspace.buddyEvents.reduce((total, event) => total + event.tasks.filter((task) => task.done).length, 0);

  function toggleTask(eventId, taskId) {
    updateWorkspace((current) => ({ ...current, buddyEvents: current.buddyEvents.map((event) => event.id === eventId ? { ...event, tasks: event.tasks.map((task) => task.id === taskId ? { ...task, done: !task.done } : task) } : event) }));
  }

  function addTask(event) {
    event.preventDefault();
    const label = taskInput.trim();
    if (!label || !selectedEvent) return;
    updateWorkspace((current) => ({ ...current, buddyEvents: current.buddyEvents.map((item) => item.id === selectedEvent.id ? { ...item, tasks: [...item.tasks, { id: `task-${Date.now()}`, label, done: false }] } : item) }));
    setTaskInput("");
    notify("Task added to the event checklist.");
  }

  function sendBuddyMessage(event) {
    event.preventDefault();
    if (!message.trim() || !selectedEvent) return;
    setMessage("");
    setMessageOpen(false);
    notify(`Your message has been drafted for ${selectedEvent.buddy.name}.`);
  }

  if (!selectedEvent) {
    return <Panel><div className="p-10 text-center text-[14px] text-[#947B87]">No upcoming events yet.</div></Panel>;
  }

  const selectedCompleted = selectedEvent.tasks.filter((task) => task.done).length;
  const selectedProgress = (selectedCompleted / selectedEvent.tasks.length) * 100;

  return (
    <div>
      <PageHeader eyebrow="Event delivery" title="Event Buddy" description="Stay aligned with your delivery team, track every task, and make event day feel effortless." actions={<Badge tone="green"><Users size={12} /> {workspace.buddyEvents.length} upcoming events</Badge>} />

      <Reveal>
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[{ icon: CalendarDays, label: "Upcoming events", value: workspace.buddyEvents.length, tone: "pink" }, { icon: ClipboardCheck, label: "Total tasks", value: totalTasks, tone: "blue" }, { icon: CheckCircle2, label: "Completed", value: completedTasks, tone: "green" }, { icon: Sparkles, label: "Readiness", value: `${Math.round((completedTasks / totalTasks) * 100)}%`, tone: "orange" }].map((item) => <Panel key={item.label} className="p-4 sm:p-5"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone === "pink" ? "bg-[#FFF0F5] text-[#D4145A]" : item.tone === "blue" ? "bg-[#EDF4FF] text-[#426AB3]" : item.tone === "green" ? "bg-[#EAF8F0] text-[#258B54]" : "bg-[#FFF3EA] text-[#DA682A]"}`}><item.icon size={18} /></span><p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-[#A18B96]">{item.label}</p><p className="mt-1 text-[24px] font-bold text-[#422E39]">{item.value}</p></Panel>)}
        </div>
      </Reveal>

      <div className="grid items-start gap-6 xl:grid-cols-[330px_minmax(0,1fr)]">
        <Reveal delay={0.04}>
          <Panel>
            <SectionHeading title="Upcoming events" description="Select an event to manage its checklist." />
            <div className="space-y-2 p-3">{workspace.buddyEvents.map((event) => { const done = event.tasks.filter((task) => task.done).length; const active = selectedEvent.id === event.id; return <button key={event.id} type="button" onClick={() => { setSelectedEventId(event.id); setTaskInput(""); }} className={`w-full rounded-xl border p-4 text-left transition ${active ? "border-[#E8BDCF] bg-[#FFF5F9]" : "border-transparent hover:border-[#EFE0E7] hover:bg-[#FFFCFD]"}`}><div className="flex items-start justify-between gap-3"><div><p className={`text-[13px] font-semibold ${active ? "text-[#C51253]" : "text-[#59404D]"}`}>{event.title}</p><p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#9B8390]"><CalendarDays size={12} />{event.date} · {event.time}</p></div><ChevronRight size={15} className={active ? "text-[#D4145A]" : "text-[#BCA7B2]"} /></div><div className="mt-3 flex items-center gap-3"><ProgressBar value={(done / event.tasks.length) * 100} className="flex-1" /><span className="text-[10px] font-semibold text-[#9A8290]">{done}/{event.tasks.length}</span></div></button>; })}</div>
          </Panel>
        </Reveal>

        <div className="space-y-6">
          <Reveal delay={0.07}>
            <Panel className="overflow-hidden">
              <div className="relative bg-gradient-to-r from-[#FFF0F5] to-[#FFF7F1] p-5 sm:p-6"><span className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-[#FF7628]/10 blur-2xl" /><div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><Badge tone="pink">Next event</Badge><h2 className="mt-3 font-playfair text-[25px] font-bold text-[#422D38]">{selectedEvent.title}</h2><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-[#8E7381]"><span className="flex items-center gap-1.5"><CalendarDays size={13} />{selectedEvent.date}</span><span className="flex items-center gap-1.5"><Clock3 size={13} />{selectedEvent.time}</span><span className="flex items-center gap-1.5"><MapPin size={13} />{selectedEvent.venue}</span></div></div><div className="rounded-2xl bg-white/75 px-4 py-3 ring-1 ring-white"><p className="text-[9px] font-semibold uppercase tracking-wide text-[#A08994]">Your role</p><p className="mt-1 text-[12px] font-semibold text-[#6A4E5C]">{selectedEvent.role}</p></div></div></div>
              <div className="p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><p className="text-[13px] font-semibold text-[#59404D]">Delivery checklist</p><p className="mt-1 text-[11px] text-[#A08994]">{selectedCompleted} of {selectedEvent.tasks.length} tasks completed</p></div><Badge tone={selectedProgress === 100 ? "green" : "orange"}>{Math.round(selectedProgress)}% ready</Badge></div><ProgressBar value={selectedProgress} tone={selectedProgress === 100 ? "green" : "brand"} className="mb-5" /><div className="space-y-2">{selectedEvent.tasks.map((task) => <button key={task.id} type="button" onClick={() => toggleTask(selectedEvent.id, task.id)} className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition ${task.done ? "border-[#D8EBDF] bg-[#F7FCF9]" : "border-[#EFE2E8] bg-[#FFFCFD] hover:border-[#E2C2D0]"}`}><CheckMark checked={task.done} /><span className={`flex-1 text-[13px] ${task.done ? "text-[#789183] line-through" : "text-[#674D5B]"}`}>{task.label}</span>{task.done && <span className="text-[10px] font-medium text-[#4C9A6B]">Done</span>}</button>)}</div><form onSubmit={addTask} className="mt-4 flex flex-col gap-2 sm:flex-row"><input className={inputClass} value={taskInput} onChange={(event) => setTaskInput(event.target.value)} placeholder="Add a new delivery task..." /><Button variant="secondary" type="submit" disabled={!taskInput.trim()}><Plus size={15} /> Add task</Button></form></div>
            </Panel>
          </Reveal>

          <Reveal delay={0.1}>
            <Panel className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><Avatar name={selectedEvent.buddy.name} size="lg" /><div><p className="text-[10px] font-semibold uppercase tracking-wide text-[#A18A96]">Your event buddy</p><h3 className="mt-1 text-[15px] font-semibold text-[#513944]">{selectedEvent.buddy.name}</h3><p className="mt-0.5 text-[12px] text-[#9A8390]">{selectedEvent.buddy.role}</p></div></div><Button variant="secondary" size="sm" onClick={() => setMessageOpen(true)}><MessageSquare size={14} /> Message buddy</Button></div>
            </Panel>
          </Reveal>
        </div>
      </div>

      <Modal open={messageOpen} onClose={() => setMessageOpen(false)} title={`Message ${selectedEvent.buddy.name}`} description="Keep your event buddy aligned on the next action." size="sm" footer={<><Button variant="secondary" onClick={() => setMessageOpen(false)}>Cancel</Button><Button type="submit" form="buddy-message-form" disabled={!message.trim()}><MessageSquare size={15} /> Save message</Button></>}>
        <form id="buddy-message-form" onSubmit={sendBuddyMessage}><label className="block text-[13px] font-semibold text-[#5D4552]">Your message<textarea className={`${inputClass} mt-2 h-32 resize-y py-3`} value={message} onChange={(event) => setMessage(event.target.value)} placeholder={`Hi ${selectedEvent.buddy.name.split(" ")[0]}, let's align on the next steps...`} /></label></form>
      </Modal>
    </div>
  );
}
