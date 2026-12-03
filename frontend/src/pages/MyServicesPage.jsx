
import { useEffect, useRef, useState } from "react";
import {
    Plus,
    Layers3,
    ImagePlus,
    X,
    Upload,
    Pencil,
    Trash2,
    Star,
    Eye,
    AlertCircle,
    CheckCircle2,
    LoaderCircle
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

const initialForm = {
    title: "",
    category: "Design & Creative",
    description: "",
    skills_required: "",
    service_rate: "",
    image_url: ""
};

export default function MyServicesPage() {
    const [filter, setFilter] = useState("All services");
    const [showForm, setShowForm] = useState(false);
    const [services, setServices] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState("");
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [viewTarget, setViewTarget] = useState(null);

    const [light, setLight] = useState(
        () => localStorage.getItem("skillspace-theme") === "light"
    );

    const fileInput = useRef(null);

    const filters = ["All services", "Published", "Drafts"];

    // SYNC THEME WITH NAVBAR
    useEffect(() => {
        const syncTheme = (event) => {
            const nextTheme =
                event.detail?.theme ||
                localStorage.getItem("skillspace-theme") ||
                "dark";

            setLight(nextTheme === "light");
        };

        window.addEventListener("skillspace-theme-change", syncTheme);

        return () => {
            window.removeEventListener("skillspace-theme-change", syncTheme);
        };
    }, []);

    // LOAD SERVICES
    const loadServices = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/services");
            setServices(response.data.services || []);
        } catch (err) {
            console.error("Load services error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load services."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadServices();
    }, []);

    // CLEAN UP PREVIEW URL
    useEffect(() => {
        return () => {
            if (preview?.startsWith("blob:")) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    // IMAGE URL
    const getImageUrl = (url) => {
        if (!url) return "";

        if (/^https?:\/\//i.test(url)) {
            return url;
        }

        return `http://localhost:5000${url}`;
    };

    // HANDLE FORM INPUTS
    const handleChange = (e) => {
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    // HANDLE IMAGE
    const handleImage = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG, WEBP, or GIF image.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image must be 5 MB or smaller.");
            e.target.value = "";
            return;
        }

        setImageFile(file);
        setForm((previous) => ({
            ...previous,
            image_url: ""
        }));

        setPreview(URL.createObjectURL(file));
        setError("");
    };

    // RESET FORM
    const resetForm = () => {
        setForm(initialForm);
        setImageFile(null);
        setPreview("");
        setEditingId(null);

        if (fileInput.current) {
            fileInput.current.value = "";
        }
    };

    // OPEN NEW FORM
    const openNewForm = () => {
        resetForm();
        setError("");
        setNotice("");
        setShowForm(true);
    };

    // OPEN EDIT FORM
    const openEditForm = (service) => {
        setEditingId(service.id);

        setForm({
            title: service.title || "",
            category: service.category || "Design & Creative",
            description: service.description || "",
            skills_required: service.skills_required || "",
            service_rate: service.service_rate ?? "",
            image_url: service.image_url || ""
        });

        setImageFile(null);

        setPreview(
            service.image_url
                ? getImageUrl(service.image_url)
                : ""
        );

        setError("");
        setNotice("");
        setViewTarget(null);
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // CLOSE FORM
    const closeForm = () => {
        setShowForm(false);
        resetForm();
        setError("");
    };

    // SAVE OR UPDATE SERVICE
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setNotice("");

        if (!form.title.trim()) {
            setError("Please enter a service title.");
            return;
        }

        if (
            form.service_rate === "" ||
            !Number.isFinite(Number(form.service_rate)) ||
            Number(form.service_rate) < 0
        ) {
            setError("Please enter a valid service rate.");
            return;
        }

        const formData = new FormData();

        Object.entries(form).forEach(([key, value]) => {
            formData.append(key, value ?? "");
        });

        if (imageFile) {
            formData.append("image", imageFile);
        }

        try {
            setSaving(true);

            if (editingId) {
                const response = await api.put(
                    `/services/${editingId}`,
                    formData
                );

                setServices((previous) =>
                    previous.map((service) =>
                        String(service.id) === String(editingId)
                            ? response.data.service
                            : service
                    )
                );

                closeForm();
                setNotice("Your service has been updated successfully!");
            } else {
                const response = await api.post(
                    "/services",
                    formData
                );

                setServices((previous) => [
                    response.data.service,
                    ...previous
                ]);

                closeForm();
                setNotice("Your service has been saved successfully!");
            }
        } catch (err) {
            console.error("Save service error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save your service. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE SERVICE
    const handleDelete = async () => {
        if (!deleteTarget) return;

        try {
            setDeleting(true);

            await api.delete(`/services/${deleteTarget.id}`);

            setServices((previous) =>
                previous.filter(
                    (item) =>
                        String(item.id) !== String(deleteTarget.id)
                )
            );

            setDeleteTarget(null);
            setNotice("Service deleted successfully!");
            setError("");
        } catch (err) {
            console.error("Delete service error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete this service."
            );

            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    // TOGGLE AVAILABILITY
    const toggleAvailability = async (service) => {
        const nextStatus =
            service.status === "active" ? "inactive" : "active";

        setError("");
        setNotice("");

        try {
            const response = await api.patch(
                `/services/${service.id}/status`,
                { status: nextStatus }
            );

            setServices((previous) =>
                previous.map((item) =>
                    String(item.id) === String(service.id)
                        ? { ...item, ...response.data.service }
                        : item
                )
            );

            setNotice(
                response.data.message ||
                `Service ${nextStatus === "active" ? "published" : "paused"} successfully!`
            );
        } catch (err) {
            console.error("Availability update error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update availability."
            );
        }
    };

    // FILTER SERVICES
    const filteredServices = services.filter((service) => {
        if (filter === "Published") {
            return service.status === "active";
        }

        if (filter === "Drafts") {
            return service.status === "inactive";
        }

        return true;
    });

    // FORMAT PESO
    const formatPeso = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP"
        }).format(Number(amount || 0));

    // MODAL THEME
    const modalTheme = light
        ? {
            panel: "bg-white border-[#dce3ed] text-[#172033]",
            muted: "text-[#64748b]",
            cancel: "border-[#dce3ed] text-[#475569] hover:bg-[#f1f5f9]",
            divider: "border-[#e2e8f0]",
            imageBackground: "bg-[#f1f5f9]"
        }
        : {
            panel: "bg-[#172326] border-white/10 text-white",
            muted: "text-slate-400",
            cancel: "border-white/15 text-slate-200 hover:bg-white/5",
            divider: "border-white/10",
            imageBackground: "bg-[#101a1d]"
        };

    // INPUT THEME
    const inputTheme = light
        ? "border-[#dce3ed] bg-white text-[#172033] placeholder:text-slate-400"
        : "border-white/15 bg-[#101a1d] text-white placeholder:text-slate-500";

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-[1500px]">

                {/* HEADER */}
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">
                            My services
                        </h1>

                        <p className="mt-2 text-sm text-slate-400">
                            Manage the services you offer.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openNewForm}
                        className="flex items-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#159b90] hover:shadow-lg hover:shadow-[#20b6a9]/20"
                    >
                        <Plus size={18} />
                        Add service
                    </button>
                </div>

                {/* ERROR */}
                {error && (
                    <div
                        role="alert"
                        className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
                    >
                        {error}
                    </div>
                )}

                {/* SUCCESS */}
                {notice && (
                    <div
                        role="status"
                        className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600"
                    >
                        <span className="flex items-center gap-2">
                            <CheckCircle2 size={18} />
                            {notice}
                        </span>

                        <button
                            type="button"
                            onClick={() => setNotice("")}
                            className="rounded-lg px-2 py-1 text-lg transition hover:bg-emerald-500/10"
                            aria-label="Dismiss message"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* FILTERS */}
                <div className="mb-6 flex flex-wrap items-center gap-2">
                    {filters.map((item) => (
                        <button
                            type="button"
                            key={item}
                            onClick={() => setFilter(item)}
                            className={`rounded-lg px-4 py-2 text-xs font-semibold transition duration-200 hover:-translate-y-0.5 ${
                                filter === item
                                    ? "bg-[#20b6a9] text-white shadow-md shadow-[#20b6a9]/15"
                                    : "border border-white/10 bg-white/[0.05] text-slate-400 hover:border-[#20b6a9]/50 hover:text-[#20b6a9]"
                            }`}
                        >
                            {item}
                        </button>
                    ))}

                    <span className="ml-auto self-center text-xs text-slate-400">
                        {services.length} services listed
                    </span>
                </div>

                {/* MAIN CONTENT */}
                <div
                    className={`grid items-start gap-6 ${
                        showForm
                            ? "xl:grid-cols-[minmax(0,1fr)_390px]"
                            : "grid-cols-1"
                    }`}
                >

                    {/* SERVICE LIST */}
                    <section className="min-w-0">

                        {loading ? (
                            <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.035] p-8 text-center text-sm text-slate-400">
                                Loading services...
                            </div>
                        ) : filteredServices.length === 0 ? (
                            <div className="max-w-2xl rounded-2xl border border-dashed border-white/20 bg-white/[0.035] p-8 text-center">
                                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#20b6a9]/10 text-[#20b6a9]">
                                    <Layers3 size={27} />
                                </div>

                                <h2 className="text-lg font-semibold">
                                    No services yet
                                </h2>

                                <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
                                    Create your first service and let others discover what you can do.
                                </p>

                                <button
                                    type="button"
                                    onClick={openNewForm}
                                    className="mt-5 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#159b90]"
                                >
                                    <Plus size={16} className="mr-1 inline" />
                                    Create your first service
                                </button>
                            </div>
                        ) : (

                            /*
                             * IMPORTANT FIX:
                             * FLEX WRAP KEEPS CARDS CLOSE TO EACH OTHER.
                             * NO MORE GRID COLUMNS STRETCHING THE SPACE.
                             */
                            <div className="flex flex-wrap items-start justify-start gap-5">

                                {filteredServices.map((service) => (
                                    <article
                                        key={service.id}
                                        className="group w-full max-w-[390px] flex-none overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] transition duration-200 hover:-translate-y-1 hover:border-[#20b6a9]/40 hover:shadow-xl hover:shadow-black/10"
                                    >
                                        {/* IMAGE */}
                                        {service.image_url ? (
                                            <div className="h-36 w-full overflow-hidden bg-black/10">
                                                <img
                                                    src={getImageUrl(service.image_url)}
                                                    alt={service.title}
                                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex h-36 w-full items-center justify-center bg-[#20b6a9]/10">
                                                <ImagePlus
                                                    size={30}
                                                    className="text-[#20b6a9]"
                                                />
                                            </div>
                                        )}

                                        <div className="p-4">

                                            {/* CATEGORY AND STATUS */}
                                            <div className="mb-2 flex items-center justify-between gap-2">
                                                <p className="truncate text-xs text-[#20b6a9]">
                                                    {service.category}
                                                </p>

                                                <span
                                                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                                                        service.status === "active"
                                                            ? "bg-[#20b6a9]/10 text-[#20b6a9]"
                                                            : "bg-slate-500/10 text-slate-400"
                                                    }`}
                                                >
                                                    {service.status || "active"}
                                                </span>
                                            </div>

                                            {/* TITLE */}
                                            <h3 className="line-clamp-1 font-semibold">
                                                {service.title}
                                            </h3>

                                            {/* DESCRIPTION */}
                                            <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-400">
                                                {service.description || "No description provided."}
                                            </p>

                                            {/* SKILLS */}
                                            {service.skills_required && (
                                                <p className="mt-2 line-clamp-1 text-xs text-slate-400">
                                                    Skills: {service.skills_required}
                                                </p>
                                            )}

                                            {/* RATE */}
                                            <p className="mt-3 border-t border-white/10 pt-3 text-sm font-semibold text-[#20b6a9]">
                                                {formatPeso(service.service_rate)}
                                                <span className="font-normal text-slate-400">
                                                    {" "}/ project
                                                </span>
                                            </p>

                                            {/* RATINGS */}
                                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                                                <span className="flex items-center gap-1 text-amber-400">
                                                    <Star size={12} />
                                                    {Number(service.average_rating || 0).toFixed(1)}
                                                    {" "}({service.review_count || 0})
                                                </span>

                                                <span>
                                                    {service.completed_requests || 0} completed
                                                    {" · "}
                                                    {service.active_requests || 0} active
                                                </span>
                                            </div>

                                            {/* AVAILABILITY */}
                                            <button
                                                type="button"
                                                onClick={() => toggleAvailability(service)}
                                                className={`mt-3 w-full rounded-lg px-3 py-2 text-xs font-semibold transition duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                                                    service.status === "active"
                                                        ? "bg-[#20b6a9]/10 text-[#20b6a9] hover:bg-[#20b6a9]/20"
                                                        : "bg-slate-500/10 text-slate-400 hover:bg-slate-500/20"
                                                }`}
                                            >
                                                {service.status === "active"
                                                    ? "Available · Click to pause"
                                                    : "Paused · Click to publish"}
                                            </button>

                                            {/* ACTION BUTTONS */}
                                            <div className="mt-3 grid grid-cols-3 gap-2">

                                                <button
                                                    type="button"
                                                    onClick={() => setViewTarget(service)}
                                                    title="View service"
                                                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2 py-2.5 text-xs font-semibold text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:border-[#20b6a9] hover:bg-[#20b6a9]/10 hover:text-[#20b6a9] hover:shadow-md hover:shadow-[#20b6a9]/10"
                                                >
                                                    <Eye size={14} />
                                                    View
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(service)}
                                                    title="Edit service"
                                                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2 py-2.5 text-xs font-semibold text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:border-[#20b6a9] hover:bg-[#20b6a9]/10 hover:text-[#20b6a9] hover:shadow-md hover:shadow-[#20b6a9]/10"
                                                >
                                                    <Pencil size={14} />
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(service)}
                                                    title="Delete service"
                                                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2 py-2.5 text-xs font-semibold text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:border-red-400 hover:bg-red-500/10 hover:text-red-400 hover:shadow-md hover:shadow-red-500/10"
                                                >
                                                    <Trash2 size={14} />
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* ADD / EDIT FORM */}
                    {showForm && (
                        <form
                            onSubmit={handleSubmit}
                            className="w-full rounded-2xl border border-white/15 bg-white/[0.06] p-5 sm:p-6"
                        >
                            <div className="mb-6 flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-bold">
                                        {editingId ? "Edit service" : "Add a service"}
                                    </h2>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Describe what you can offer.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeForm}
                                    aria-label="Close form"
                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-[#20b6a9]"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <label className="mb-2 block text-sm font-semibold">
                                Service title *
                            </label>

                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                required
                                maxLength={150}
                                placeholder="e.g. Logo design"
                                className={`mb-5 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[#20b6a9] ${inputTheme}`}
                            />

                            <label className="mb-2 block text-sm font-semibold">
                                Category
                            </label>

                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                className={`mb-5 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${inputTheme}`}
                            >
                                <option>Design & Creative</option>
                                <option>Development</option>
                                <option>Writing & Business</option>
                                <option>Video & Animation</option>
                                <option>Tutoring & Learning</option>
                            </select>

                            <label className="mb-2 block text-sm font-semibold">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={4}
                                placeholder="What does your service include?"
                                className={`mb-5 w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${inputTheme}`}
                            />

                            <label className="mb-2 block text-sm font-semibold">
                                Skills
                            </label>

                            <input
                                name="skills_required"
                                value={form.skills_required}
                                onChange={handleChange}
                                placeholder="e.g. Canva, Photoshop"
                                className={`mb-5 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${inputTheme}`}
                            />

                            <label className="mb-2 block text-sm font-semibold">
                                Rate (PHP) *
                            </label>

                            <input
                                name="service_rate"
                                value={form.service_rate}
                                onChange={handleChange}
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                placeholder="e.g. 500"
                                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${inputTheme}`}
                            />

                            {/* IMAGE UPLOAD */}
                            <div className="my-5 rounded-xl border border-dashed border-white/20 p-5 text-center text-sm text-slate-400">
                                <ImagePlus className="mx-auto mb-2 text-[#20b6a9]" />

                                <p className="mb-3">
                                    Add a sample image
                                </p>

                                <input
                                    ref={fileInput}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    onChange={handleImage}
                                    className="hidden"
                                />

                                <button
                                    type="button"
                                    onClick={() => fileInput.current?.click()}
                                    className="mx-auto flex cursor-pointer items-center gap-2 rounded-lg border border-[#20b6a9]/40 px-4 py-2 text-xs font-semibold text-[#20b6a9] transition hover:-translate-y-0.5 hover:bg-[#20b6a9]/10"
                                >
                                    <Upload size={15} />
                                    Choose image
                                </button>

                                <p className="my-3 text-xs">OR</p>

                                <input
                                    name="image_url"
                                    value={form.image_url}
                                    onChange={(e) => {
                                        handleChange(e);
                                        setImageFile(null);
                                        setPreview("");

                                        if (fileInput.current) {
                                            fileInput.current.value = "";
                                        }
                                    }}
                                    placeholder="Paste image URL"
                                    className={`w-full rounded-lg border px-3 py-2 text-xs outline-none focus:border-[#20b6a9] ${inputTheme}`}
                                />

                                {preview && (
                                    <div className="mt-4">
                                        <img
                                            src={preview}
                                            alt="Service preview"
                                            className="mx-auto max-h-40 max-w-full rounded-lg object-contain"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setImageFile(null);
                                                setPreview("");
                                                setForm((previous) => ({
                                                    ...previous,
                                                    image_url: ""
                                                }));

                                                if (fileInput.current) {
                                                    fileInput.current.value = "";
                                                }
                                            }}
                                            className="mt-2 text-xs text-red-400 transition hover:text-red-300"
                                        >
                                            Remove image
                                        </button>
                                    </div>
                                )}

                                <p className="mt-3 text-[11px] text-slate-500">
                                    JPG, PNG, WEBP, or GIF · Maximum 5 MB
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#20b6a9] py-3 text-sm font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#159b90] hover:shadow-lg hover:shadow-[#20b6a9]/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? (
                                    <>
                                        <LoaderCircle size={17} className="animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={17} />
                                        {editingId ? "Save changes" : "Save service"}
                                    </>
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {/* VIEW SERVICE MODAL */}
            {viewTarget && (
                <div
                    className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => setViewTarget(null)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="view-service-title"
                        className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border shadow-2xl ${modalTheme.panel}`}
                        onClick={(event) => event.stopPropagation()}
                    >
                        {viewTarget.image_url ? (
                            <img
                                src={getImageUrl(viewTarget.image_url)}
                                alt={viewTarget.title}
                                className="h-52 w-full object-cover"
                            />
                        ) : (
                            <div className={`flex h-40 items-center justify-center ${modalTheme.imageBackground}`}>
                                <ImagePlus size={35} className="text-[#20b6a9]" />
                            </div>
                        )}

                        <div className="p-6">
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <span className="text-xs text-[#20b6a9]">
                                    {viewTarget.category || "Student service"}
                                </span>

                                <span className={`text-xs font-semibold capitalize ${
                                    viewTarget.status === "active"
                                        ? "text-[#20b6a9]"
                                        : modalTheme.muted
                                }`}>
                                    {viewTarget.status || "active"}
                                </span>
                            </div>

                            <h2 id="view-service-title" className="text-xl font-bold">
                                {viewTarget.title}
                            </h2>

                            <p className={`mt-3 whitespace-pre-wrap text-sm leading-6 ${modalTheme.muted}`}>
                                {viewTarget.description || "No description provided."}
                            </p>

                            {viewTarget.skills_required && (
                                <p className={`mt-3 text-xs ${modalTheme.muted}`}>
                                    Skills: {viewTarget.skills_required}
                                </p>
                            )}

                            <p className="mt-4 text-xl font-bold text-[#20b6a9]">
                                {formatPeso(viewTarget.service_rate)}
                            </p>

                            <div className={`mt-4 flex flex-wrap gap-4 border-t pt-4 text-xs ${modalTheme.divider} ${modalTheme.muted}`}>
                                <span className="flex items-center gap-1 text-amber-400">
                                    <Star size={13} />
                                    {Number(viewTarget.average_rating || 0).toFixed(1)}
                                    {" "}({viewTarget.review_count || 0} reviews)
                                </span>

                                <span>
                                    {viewTarget.completed_requests || 0} completed
                                </span>

                                <span>
                                    {viewTarget.active_requests || 0} active
                                </span>
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setViewTarget(null)}
                                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${modalTheme.cancel}`}
                                >
                                    Close
                                </button>

                                <button
                                    type="button"
                                    onClick={() => openEditForm(viewTarget)}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-[#20b6a9] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
                                >
                                    <Pencil size={15} />
                                    Edit service
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {deleteTarget && (
                <div
                    className="fixed inset-0 z-[160] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
                    onClick={() => !deleting && setDeleteTarget(null)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-service-title"
                        className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl ${modalTheme.panel}`}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                            <AlertCircle size={25} />
                        </div>

                        <h2 id="delete-service-title" className="text-lg font-bold">
                            Delete this service?
                        </h2>

                        <p className={`mt-2 text-sm leading-6 ${modalTheme.muted}`}>
                            Are you sure you want to delete{" "}
                            <strong className={light ? "text-[#172033]" : "text-white"}>
                                "{deleteTarget.title}"
                            </strong>
                            ? This action cannot be undone.
                        </p>

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setDeleteTarget(null)}
                                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${modalTheme.cancel} disabled:opacity-50`}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={deleting}
                                onClick={handleDelete}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {deleting ? (
                                    <>
                                        <LoaderCircle size={16} className="animate-spin" />
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={15} />
                                        Yes, delete
                                    </>
                                )}
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </DashboardLayout>
    );
}
