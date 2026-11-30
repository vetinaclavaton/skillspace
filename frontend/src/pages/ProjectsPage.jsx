import { useState } from "react";
import { Plus, Pencil, Trash2, BriefcaseBusiness } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";

export default function ProjectsPage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Inspired, find your next project</h1>
            <p className="mt-2 text-sm text-slate-400">Post opportunities and collaborate with student talent.</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white">
            <Plus size={18} /> Post a project
          </button>
        </div>

        {showForm && (
          <form onSubmit={(e) => { e.preventDefault(); alert("Project form ready. Backend connection comes next."); }}
            className="mb-6 rounded-2xl border border-white/10 bg-white/[0.06] p-6">
            <h2 className="mb-5 text-lg font-bold">Create a project post</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <input required placeholder="Project title" className="rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white" />
              <input placeholder="Budget (e.g. $100–150)" className="rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white" />
              <input type="date" className="rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white" />
              <select className="rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white">
                <option>Design & Creative</option><option>Development</option><option>Writing & Business</option>
              </select>
            </div>
            <textarea rows="3" placeholder="Brief project description" className="mt-4 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white" />
            <button className="mt-4 rounded-xl bg-[#20b6a9] px-6 py-3 text-sm font-bold text-white">Save project</button>
          </form>
        )}

        <section className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.055]">
          <div className="flex items-center justify-between border-b border-white/15 px-5 py-5">
            <h2 className="font-semibold">Your project posts</h2>
            <span className="text-xs text-slate-400">0 posts</span>
          </div>
          <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 border-b border-white/15 px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-[#20b6a9] md:grid">
            <span>Project</span><span>Budget</span><span>Status</span><span>Responses</span><span>Actions</span>
          </div>
          <div className="p-8 text-center">
            <BriefcaseBusiness size={30} className="mx-auto mb-3 text-[#20b6a9]" />
            <h3 className="font-semibold">No project posts yet</h3>
            <p className="mt-2 text-sm text-slate-400">Your posted projects will appear here.</p>
            <button onClick={() => setShowForm(true)} className="mt-5 rounded-xl border border-[#20b6a9]/40 px-5 py-2.5 text-sm font-semibold text-[#20b6a9]">Post your first project</button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}