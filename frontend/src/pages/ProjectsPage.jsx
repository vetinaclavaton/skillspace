
import { useEffect, useState } from "react";
import { Plus, BriefcaseBusiness, X } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

const initialForm = {
    title: "",
    budget: "",
    deadline: "",
    category: "Design & Creative",
    description: "",
    required_skills: ""
};

export default function ProjectsPage() {
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const loadProjects = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/projects");
            setProjects(response.data.projects || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load projects.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProjects();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.title.trim() || !form.description.trim()) {
            setError("Please complete the project title and description.");
            return;
        }

        setSaving(true);

        try {
            const response = await api.post("/projects", {
                ...form,
                budget: form.budget === "" ? null : Number(form.budget)
            });

            setProjects((previous) => [
                response.data.project,
                ...previous
            ]);

            setForm(initialForm);
            setShowForm(false);

            window.alert("Your project has been posted successfully!");
        } catch (err) {
            const message =
                err.response?.data?.message ||
                "Unable to save your project. Please try again.";

            setError(message);
            window.alert(message);
        } finally {
            setSaving(false);
        }
    };

    const formatPeso = (amount) => {
        if (amount === null || amount === undefined || amount === "") {
            return "Not specified";
        }

        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP"
        }).format(Number(amount));
    };

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-[1500px]">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">
                            Inspired, find your next project
                        </h1>
                        <p className="mt-2 text-sm text-slate-400">
                            Post opportunities and collaborate with student talent.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setError("");
                            setShowForm(true);
                        }}
                        className="flex items-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
                    >
                        <Plus size={18} />
                        Post a project
                    </button>
                </div>

                {error && (
                    <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                        {error}
                    </div>
                )}

                {showForm && (
                    <form
                        onSubmit={handleSubmit}
                        className="mb-6 rounded-2xl border border-white/10 bg-white/[0.06] p-6"
                    >
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-lg font-bold">
                                Create a project post
                            </h2>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="text-slate-400 transition hover:text-[#20b6a9]"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                required
                                maxLength={200}
                                placeholder="Project title"
                                className="rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]"
                            />

                            <input
                                name="budget"
                                value={form.budget}
                                onChange={handleChange}
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Budget (₱)"
                                className="rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]"
                            />

                            <input
                                name="deadline"
                                value={form.deadline}
                                onChange={handleChange}
                                type="date"
                                className="rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]"
                            />

                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                className="rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]"
                            >
                                <option>Design & Creative</option>
                                <option>Development</option>
                                <option>Writing & Business</option>
                                <option>Video & Animation</option>
                                <option>Tutoring & Learning</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <input
                            name="required_skills"
                            value={form.required_skills}
                            onChange={handleChange}
                            placeholder="Required skills (e.g. Canva, Photoshop)"
                            className="mt-4 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]"
                        />

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            required
                            rows="3"
                            placeholder="Brief project description"
                            className="mt-4 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]"
                        />

                        <button
                            type="submit"
                            disabled={saving}
                            className="mt-4 rounded-xl bg-[#20b6a9] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#159b90] disabled:opacity-60"
                        >
                            {saving ? "Saving..." : "Save project"}
                        </button>
                    </form>
                )}

                <section className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.055]">
                    <div className="flex items-center justify-between border-b border-white/15 px-5 py-5">
                        <h2 className="font-semibold">Your project posts</h2>
                        <span className="text-xs text-slate-400">
                            {projects.length} posts
                        </span>
                    </div>

                    {loading ? (
                        <div className="p-8 text-center text-sm text-slate-400">
                            Loading projects...
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="p-8 text-center">
                            <BriefcaseBusiness
                                size={30}
                                className="mx-auto mb-3 text-[#20b6a9]"
                            />
                            <h3 className="font-semibold">
                                No project posts yet
                            </h3>
                            <p className="mt-2 text-sm text-slate-400">
                                Your posted projects will appear here.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setError("");
                                    setShowForm(true);
                                }}
                                className="mt-5 rounded-xl border border-[#20b6a9]/40 px-5 py-2.5 text-sm font-semibold text-[#20b6a9] transition hover:bg-[#20b6a9]/10"
                            >
                                Post your first project
                            </button>
                        </div>
                    ) : (
                        <div className="divide-y divide-white/10">
                            {projects.map((project) => (
                                <article
                                    key={project.id}
                                    className="p-5 transition hover:bg-white/[0.025]"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h3 className="font-semibold">
                                                {project.title}
                                            </h3>
                                            <p className="mt-2 text-sm text-slate-400">
                                                {project.description}
                                            </p>
                                            <p className="mt-3 text-xs text-slate-400">
                                                {project.category || "Other"} · {formatPeso(project.budget)}
                                                {project.deadline
                                                    ? ` · Deadline: ${String(project.deadline).slice(0, 10)}`
                                                    : ""}
                                            </p>
                                        </div>

                                        <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs text-[#20b6a9]">
                                            {project.status || "open"}
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
}
