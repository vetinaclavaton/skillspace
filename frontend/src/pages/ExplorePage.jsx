import { useState } from "react";
import { Search, SlidersHorizontal, ImagePlus, Star } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";

const categories = [
  "All categories",
  "Design & Creative",
  "Development",
  "Writing & Business",
  "Video & Animation",
  "Tutoring & Learning",
];

export default function ExplorePage() {
  const [tab, setTab] = useState("Services");
  const [category, setCategory] = useState("All categories");
  const [search, setSearch] = useState("");

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">Find a Skill, Meet your People.</h1>
          <p className="mt-2 text-sm text-[#20b6a9]">Explore services and student talent.</p>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="mb-7 flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-white/15 bg-white/[0.06] px-4">
            <Search className="shrink-0 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder='Try "brand design" or "portfolio website"'
              className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-slate-500" />
          </div>
          <button className="rounded-xl bg-[#20b6a9] px-9 py-4 font-semibold text-white">Search</button>
        </form>

        <div className="mb-6 flex items-center gap-6 border-b border-white/15">
          {["Services", "Freelancers"].map((item) => (
            <button key={item} onClick={() => setTab(item)}
              className={`border-b-2 px-1 pb-3 text-sm font-semibold ${tab === item ? "border-[#20b6a9] text-[#20b6a9]" : "border-transparent text-slate-400"}`}>
              {item}
            </button>
          ))}
          <span className="ml-auto hidden text-xs text-slate-400 sm:block">Explore together. Create something better.</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
          <aside className="h-fit rounded-2xl border border-white/15 bg-white/[0.055] p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-semibold">Filters</h2>
              <button onClick={() => setCategory("All categories")} className="text-xs text-[#20b6a9]">Reset</button>
            </div>
            <div className="border-t border-white/15 pt-5">
              <h3 className="mb-4 text-sm font-semibold">Category</h3>
              <div className="space-y-4">
                {categories.map((item) => (
                  <label key={item} className="flex cursor-pointer items-center gap-3 text-sm text-slate-300">
                    <input type="radio" name="category" checked={category === item} onChange={() => setCategory(item)} className="accent-[#20b6a9]" />
                    {item}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-white/15 pt-5">
              <h3 className="mb-4 text-sm font-semibold">Budget per project</h3>
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Min $" className="w-full rounded-lg border border-white/15 bg-transparent px-3 py-2 text-xs" />
                <input placeholder="Max $" className="w-full rounded-lg border border-white/15 bg-transparent px-3 py-2 text-xs" />
              </div>
            </div>

            <div className="mt-6 border-t border-white/15 pt-5">
              <h3 className="mb-4 text-sm font-semibold">Availability</h3>
              <label className="mb-3 flex items-center gap-3 text-sm text-slate-300"><input type="checkbox" className="accent-[#20b6a9]" /> Available now</label>
              <label className="flex items-center gap-3 text-sm text-slate-300"><input type="checkbox" className="accent-[#20b6a9]" /> Within 7 days</label>
            </div>

            <div className="mt-6 border-t border-white/15 pt-5">
              <h3 className="mb-4 text-sm font-semibold">Rating</h3>
              <label className="mb-3 flex items-center gap-3 text-sm text-slate-300"><input type="checkbox" className="accent-[#20b6a9]" /> 4 stars & up</label>
              <label className="flex items-center gap-3 text-sm text-slate-300"><input type="checkbox" className="accent-[#20b6a9]" /> 5 stars only</label>
            </div>
          </aside>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-400">Featured {tab.toLowerCase()}</p>
              <button className="flex items-center gap-2 text-xs text-slate-400"><SlidersHorizontal size={15} /> Recommended</button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <article key={item} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055]">
                  <div className="flex aspect-[4/3] items-center justify-center border-b border-white/10 bg-gradient-to-br from-[#1c3033] to-[#111d20]">
                    <div className="text-center text-slate-400">
                      <ImagePlus size={34} className="mx-auto mb-3 text-[#20b6a9]" />
                      <p className="text-xs font-semibold">Project image placeholder</p>
                      <p className="mt-1 text-[10px]">Landscape photo</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-[10px] text-[#20b6a9]">{category === "All categories" ? "Student work" : category}</span>
                      <span className="flex items-center gap-1 text-xs text-amber-400"><Star size={13} /> Featured</span>
                    </div>
                    <h3 className="font-semibold">{tab === "Services" ? "Your next service" : "Student creator"}</h3>
                    <p className="mt-2 text-xs text-slate-400">A space for creative work and new opportunities.</p>
                    <div className="mt-4 border-t border-white/10 pt-3 text-xs text-slate-500">New listing</div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}