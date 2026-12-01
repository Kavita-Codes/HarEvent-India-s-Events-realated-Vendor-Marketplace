import { useState } from "react";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Crown,
  Heart,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Reveal } from "../MainAnimation";
import SearchableSelect from "../SearchableSelect";
import { useVendorDashboard } from "./vendorDashboardStore";
import { Avatar, Badge, Button, EmptyState, Field, inputClass, Modal, PageHeader, Panel, Tabs } from "./VendorUI";

const categories = ["All", "Wins", "Questions", "Team Up"];
const categoryTones = { Wins: "green", Questions: "blue", "Team Up": "pink" };

export default function Community() {
  const { workspace, updateWorkspace, notify } = useVendorDashboard();
  const [activeCategory, setActiveCategory] = useState("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [comment, setComment] = useState("");
  const [form, setForm] = useState({ title: "", body: "", category: "Wins" });
  const selectedPost = workspace.communityPosts.find((post) => post.id === selectedPostId);
  const filteredPosts = workspace.communityPosts.filter((post) => activeCategory === "All" || post.category === activeCategory);

  function toggleLike(id) {
    updateWorkspace((current) => ({ ...current, communityPosts: current.communityPosts.map((post) => post.id === id ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) } : post) }));
  }

  function toggleSave(id) {
    updateWorkspace((current) => ({ ...current, communityPosts: current.communityPosts.map((post) => post.id === id ? { ...post, saved: !post.saved } : post) }));
    notify("Post saved to your community bookmarks.");
  }

  function createPost(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      notify("Add a title and message before publishing.", "error");
      return;
    }
    const post = {
      id: `post-${Date.now()}`,
      author: workspace.profile.businessName || workspace.profile.fullName,
      initials: (workspace.profile.businessName || workspace.profile.fullName).split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
      role: `${workspace.profile.serviceCategory || "Event Professional"} · ${workspace.profile.city || "HarEvent Community"}`,
      category: form.category,
      time: "Just now",
      title: form.title.trim(),
      body: form.body.trim(),
      likes: 0,
      comments: [],
      liked: false,
      saved: false,
    };
    updateWorkspace((current) => ({ ...current, communityPosts: [post, ...current.communityPosts] }));
    setForm({ title: "", body: "", category: "Wins" });
    setCreateOpen(false);
    notify("Your post is now live in the vendor community.");
  }

  function addComment(event) {
    event.preventDefault();
    if (!comment.trim() || !selectedPost) return;
    updateWorkspace((current) => ({ ...current, communityPosts: current.communityPosts.map((post) => post.id === selectedPost.id ? { ...post, comments: [...post.comments, { id: `comment-${Date.now()}`, author: workspace.profile.fullName, body: comment.trim(), time: "Just now" }] } : post) }));
    setComment("");
    notify("Your comment has been added.");
  }

  return (
    <div>
      <PageHeader eyebrow="Vendor network" title="EB Community" description="Learn from peers, celebrate wins, and find trusted partners for your next big event." actions={<Button onClick={() => setCreateOpen(true)}><Plus size={16} /> Create post</Button>} />

      <Reveal>
        <Panel className="relative mb-6 overflow-hidden bg-gradient-to-r from-[#3E2432] via-[#762347] to-[#B43A55] p-6 text-white sm:p-7">
          <span className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-[#F38BB1]/20 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-4"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#FFDA94] ring-1 ring-white/15"><Users size={27} /></span><div><Badge tone="gold" className="bg-white/10 text-[#FFDA94] ring-white/15"><Crown size={11} /> Partner community</Badge><h2 className="mt-2 font-playfair text-[25px] font-bold">Better business, together.</h2><p className="mt-1 text-[12px] text-white/60">A trusted space for India&apos;s event professionals.</p></div></div><div className="flex gap-6"><div><p className="text-[22px] font-bold">2.4k</p><p className="text-[10px] text-white/50">Members</p></div><div><p className="text-[22px] font-bold">{workspace.communityPosts.length}</p><p className="text-[10px] text-white/50">Discussions</p></div><div><p className="text-[22px] font-bold">18</p><p className="text-[10px] text-white/50">Cities</p></div></div></div>
        </Panel>
      </Reveal>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <Reveal delay={0.04}>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><Tabs tabs={categories.map((category) => ({ value: category, label: category }))} active={activeCategory} onChange={setActiveCategory} /><span className="text-[11px] text-[#A18B96]">{filteredPosts.length} conversation{filteredPosts.length === 1 ? "" : "s"}</span></div>
          </Reveal>
          <div className="space-y-4">
            {filteredPosts.length === 0 ? <Panel><EmptyState icon={MessageCircle} title="Start the conversation" description="Be the first vendor to share a post in this category." action={<Button size="sm" onClick={() => setCreateOpen(true)}><Plus size={14} /> Create post</Button>} /></Panel> : filteredPosts.map((post, index) => <Reveal key={post.id} delay={0.04 + index * 0.035}><Panel className="p-5 sm:p-6"><div className="flex items-start gap-3"><Avatar name={post.author} size="sm" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-[13px] font-semibold text-[#513944]">{post.author}</p><Badge tone={categoryTones[post.category] || "gray"}>{post.category}</Badge></div><p className="mt-0.5 text-[10px] text-[#A08A95]">{post.role} · {post.time}</p></div><button type="button" onClick={() => toggleSave(post.id)} aria-label={post.saved ? "Unsave post" : "Save post"} className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${post.saved ? "bg-[#FFF0F5] text-[#D4145A]" : "text-[#B29AA6] hover:bg-[#FFF3F7] hover:text-[#D4145A]"}`}><Bookmark size={15} fill={post.saved ? "currentColor" : "none"} /></button></div><button type="button" onClick={() => setSelectedPostId(post.id)} className="mt-4 block w-full text-left"><h3 className="text-[17px] font-bold leading-6 text-[#422E39] transition hover:text-[#C51253]">{post.title}</h3><p className="mt-2 text-[13px] leading-6 text-[#8E7481]">{post.body}</p></button><div className="mt-5 flex items-center gap-4 border-t border-[#F2E7EC] pt-4"><button type="button" onClick={() => toggleLike(post.id)} className={`inline-flex items-center gap-1.5 text-[12px] font-semibold transition ${post.liked ? "text-[#D4145A]" : "text-[#9A8290] hover:text-[#D4145A]"}`}><Heart size={15} fill={post.liked ? "currentColor" : "none"} />{post.likes}</button><button type="button" onClick={() => setSelectedPostId(post.id)} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#9A8290] transition hover:text-[#D4145A]"><MessageCircle size={15} />{post.comments.length}</button><button type="button" onClick={() => setSelectedPostId(post.id)} className="ml-auto inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#D4145A]">Join discussion <ArrowRight size={13} /></button></div></Panel></Reveal>)}
          </div>
        </div>

        <aside className="space-y-6">
          <Reveal delay={0.07}>
            <Panel className="p-5 sm:p-6"><h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#513944]"><TrendingUp size={16} className="text-[#D4145A]" /> Trending topics</h3><div className="mt-4 flex flex-wrap gap-2">{["Sustainable decor", "Wedding season", "Vendor collaborations", "Pricing strategy", "Client experience"].map((topic) => <button key={topic} type="button" onClick={() => { setActiveCategory("All"); notify(`Showing all conversations. Search for “${topic}” in community posts.`); }} className="rounded-full bg-[#FFF3F7] px-3 py-1.5 text-[11px] font-medium text-[#A34C6C] transition hover:bg-[#FBE4EE]">#{topic.replace(/\s/g, "")}</button>)}</div></Panel>
          </Reveal>
          <Reveal delay={0.09}>
            <Panel className="p-5 sm:p-6"><h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#513944]"><CheckCircle2 size={16} className="text-[#2DA66B]" /> Community guidelines</h3><ul className="mt-4 space-y-3 text-[12px] leading-5 text-[#917784]">{["Be generous with genuine experience", "Respect client privacy and confidentiality", "No spam, self-promotion, or direct selling", "Give constructive, specific feedback"].map((rule) => <li key={rule} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4145A]" />{rule}</li>)}</ul></Panel>
          </Reveal>
          <Reveal delay={0.11}>
            <Panel className="overflow-hidden"><div className="bg-gradient-to-br from-[#FFF7E4] to-[#FFF1E7] p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#B47C17] shadow-sm"><Sparkles size={18} /></span><h3 className="mt-4 text-[15px] font-semibold text-[#62482B]">Meet your next collaborator</h3><p className="mt-2 text-[12px] leading-5 text-[#A08463]">Gold members get access to partner matching and featured community introductions.</p><Button size="sm" variant="dark" className="mt-4">Explore partner matching <ArrowRight size={13} /></Button></div></Panel>
          </Reveal>
        </aside>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Share with the community" description="Post a win, ask a thoughtful question, or find a collaborator." size="lg" footer={<><Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button><Button type="submit" form="community-post-form"><Send size={15} /> Publish post</Button></>}>
        <form id="community-post-form" onSubmit={createPost} className="space-y-5"><Field label="Category"><SearchableSelect className={inputClass} value={form.category} onChange={(value) => setForm((current) => ({ ...current, category: value }))} options={["Wins", "Questions", "Team Up"]} placeholder="Select a category" ariaLabel="Post category" /></Field><Field label="Post title"><input className={inputClass} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} maxLength={120} placeholder="What would you like to share?" /></Field><Field label="Your message" hint={`${form.body.length}/1200 characters`}><textarea className={`${inputClass} h-40 resize-y py-3`} value={form.body} onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))} maxLength={1200} placeholder="Give the community context, details, and a clear reason to join the conversation..." /></Field></form>
      </Modal>

      <Modal open={Boolean(selectedPost)} onClose={() => setSelectedPostId(null)} title={selectedPost?.title || "Community discussion"} description={selectedPost ? `${selectedPost.author} · ${selectedPost.category}` : ""} size="lg" footer={<Button variant="secondary" onClick={() => setSelectedPostId(null)}>Close discussion</Button>}>
        {selectedPost && <div><div className="flex items-center gap-3"><Avatar name={selectedPost.author} /><div><p className="text-[14px] font-semibold text-[#513944]">{selectedPost.author}</p><p className="mt-0.5 text-[11px] text-[#9F8793]">{selectedPost.role}</p></div></div><p className="mt-5 whitespace-pre-line text-[14px] leading-7 text-[#826875]">{selectedPost.body}</p><div className="mt-5 flex items-center gap-4 border-y border-[#F1E4EA] py-3"><button type="button" onClick={() => toggleLike(selectedPost.id)} className={`inline-flex items-center gap-1.5 text-[12px] font-semibold ${selectedPost.liked ? "text-[#D4145A]" : "text-[#927A86]"}`}><Heart size={15} fill={selectedPost.liked ? "currentColor" : "none"} />{selectedPost.likes} likes</button><span className="text-[12px] text-[#927A86]">{selectedPost.comments.length} comments</span></div><div className="mt-5 space-y-4">{selectedPost.comments.map((item) => <div key={item.id} className="rounded-2xl bg-[#F8F3F6] p-4"><div className="flex items-center justify-between"><p className="text-[12px] font-semibold text-[#614754]">{item.author}</p><span className="text-[10px] text-[#A38D98]">{item.time}</span></div><p className="mt-2 text-[13px] leading-6 text-[#856B77]">{item.body}</p></div>)}</div><form onSubmit={addComment} className="mt-5"><Field label="Add to the discussion"><div className="flex flex-col gap-2 sm:flex-row"><input className={inputClass} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Write a thoughtful comment..." /><Button type="submit" disabled={!comment.trim()}><Send size={14} /> Comment</Button></div></Field></form></div>}
      </Modal>
    </div>
  );
}
