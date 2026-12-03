
import { useEffect, useState } from "react";
import {
    Plus,
    BriefcaseBusiness,
    X,
    Pencil,
    Trash2
} from "lucide-react";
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
    const [editingId, setEditingId] = useState(null);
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
            setError(
                err.response?.data?.message ||
                "Unable to load projects."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProjects();
    }, []);

    const handleChange = (e) => {
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const openNewForm = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setShowForm(true);
    };

    const openEditForm = (project) => {
        setEditingId(project.id);
        setForm({
            title: project.title || "",
            budget: project.budget ?? "",
            deadline: project.deadline
                ? String(project.deadline).slice(0, 10)
                : "",
            category: project.category || "Design & Creative",
            description: project.description || "",
            required_skills: project.required_skills || ""
        });
        setError("");
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(initialForm);
        setError("");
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
            const payload = {
                ...form,
                budget: form.budget === "" ? null : Number(form.budget)
            };

            if (editingId) {
                const response = await api.put(
                    `/projects/${editingId}`,
                    payload
                );

                setProjects((previous) =>
                    previous.map((project) =>
                        project.id === editingId
                            ? response.data.project
                            : project
                    )
                );

                window.alert("Project updated successfully!");
            } else {
                const response = await api.post("/projects", payload);

                setProjects((previous) => [
                    response.data.project,
                    ...previous
                ]);

                window.alert("Your project has been posted successfully!");
            }

            closeForm();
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

    const handleDelete = async (project) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${project.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await api.delete(`/projects/${project.id}`);

            setProjects((previous) =>
                previous.filter((item) => item.id !== project.id)
            );

            window.alert("Project deleted successfully.");
        } catch (err) {
            window.alert(
                err.response?.data?.message ||
                "Unable to delete this project."
            );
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
                        onClick={openNewForm}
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
                                {editingId ? "Edit project post" : "Create a project post"}
                            </h2>

                            <button
                                type="button"
                                onClick={closeForm}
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
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Save changes"
                                    : "Save project"}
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
                                onClick={openNewForm}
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
                                        <div className="min-w-0 flex-1">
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
                                            {project.required_skills && (
                                                <p className="mt-2 text-xs text-slate-400">
                                                    Skills: {project.required_skills}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs text-[#20b6a9]">
                                                {project.status || "open"}
                                            </span>
                                            <button
                                                type="button"
                                                title="Edit project"
                                                onClick={() => openEditForm(project)}
                                                className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-[#20b6a9] hover:text-[#20b6a9]"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                title="Delete project"
                                                onClick={() => handleDelete(project)}
                                                className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-red-400 hover:text-red-400"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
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
