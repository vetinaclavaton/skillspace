import { useState } from "react";
import { Plus, Layers3, Pencil, Trash2, Eye, ImagePlus } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";

export default function MyServicesPage() {
  const [filter, setFilter] = useState("All services");
  const [showForm, setShowForm] = useState(false);

  const filters = ["All services", "Published", "Drafts"];

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">My services</h1>
            <p className="mt-2 text-sm text-slate-400">Manage the services you offer.</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white">
            <Plus size={18} /> Add service
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button key={item} onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold ${filter === item ? "bg-[#20b6a9] text-white" : "border border-white/10 bg-white/[0.05] text-slate-400"}`}>
              {item}
            </button>
          ))}
          <span className="ml-auto self-center text-xs text-slate-400">0 services listed</span>
        </div>

        <div className={`grid gap-6 ${showForm ? "xl:grid-cols-[1.3fr_0.9fr]" : "grid-cols-1"}`}>
          <section className="space-y-4">
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.035] p-8 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#20b6a9]/10 text-[#20b6a9]">
                <Layers3 size={27} />
              </div>
              <h2 className="text-lg font-semibold">No services yet</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">Create your first service and let others discover what you can do.</p>
              <button onClick={() => setShowForm(true)} className="mt-5 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white">
                + Create your first service
              </button>
            </div>
          </section>

          {showForm && (
            <form onSubmit={(e) => { e.preventDefault(); alert("The form UI is ready. Service saving will be connected to the backend later."); }}
              className="rounded-2xl border border-white/15 bg-white/[0.06] p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold">Add a service</h2>
                  <p className="mt-1 text-xs text-slate-400">Describe what you can offer.</p>
                </div>
                <button type="button" onClick={() => setShowForm(false)} className="text-slate-400">✕</button>
              </div>

              <label className="mb-2 block text-sm">Service title</label>
              <input required placeholder="e.g. Logo design" className="mb-5 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]" />

              <label className="mb-2 block text-sm">Category</label>
              <select className="mb-5 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white">
                <option>Design & Creative</option>
                <option>Development</option>
                <option>Writing & Business</option>
                <option>Video & Animation</option>
                <option>Tutoring & Learning</option>
              </select>

              <label className="mb-2 block text-sm">Description</label>
              <textarea required rows="4" placeholder="What does your service include?" className="mb-5 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]" />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm">Rate (USD)</label>
                  <input type="number" min="0" placeholder="e.g. 25" className="w-full rounded-xl border border-white/15 bg-[#101a1d] px-3 py-3 text-sm text-white" />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Rate type</label>
                  <select className="w-full rounded-xl border border-white/15 bg-[#101a1d] px-3 py-3 text-sm text-white">
                    <option>Per project</option>
                    <option>Per hour</option>
                  </select>
                </div>
              </div>

              <div className="my-5 rounded-xl border border-dashed border-white/20 p-5 text-center text-sm text-slate-400">
                <ImagePlus className="mx-auto mb-2 text-[#20b6a9]" />
                Add sample images or files (placeholder)
              </div>

              <button className="w-full rounded-xl bg-[#20b6a9] py-3 text-sm font-bold text-white">Save service</button>
              <p className="mt-3 text-center text-xs text-slate-500">Backend saving will be added in the integration step.</p>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}