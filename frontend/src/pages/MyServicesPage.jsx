
import { useEffect, useRef, useState } from "react";
import {
    Plus,
    Layers3,
    ImagePlus,
    X,
    Upload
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
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const fileInput = useRef(null);

    const filters = ["All services", "Published", "Drafts"];

    const loadServices = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/services");
            setServices(response.data.services || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load services.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadServices();
    }, []);

    useEffect(() => {
        return () => {
            if (preview && preview.startsWith("blob:")) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleImage = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            window.alert("Please select a valid image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            window.alert("Image must be 5MB or smaller.");
            return;
        }

        setImageFile(file);
        setForm((previous) => ({ ...previous, image_url: "" }));
        setPreview(URL.createObjectURL(file));
    };

    const resetForm = () => {
        setForm(initialForm);
        setImageFile(null);
        setPreview("");

        if (fileInput.current) {
            fileInput.current.value = "";
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.title.trim()) {
            window.alert("Please enter a service title.");
            return;
        }

        if (form.service_rate === "" || Number(form.service_rate) < 0) {
            window.alert("Please enter a valid service rate.");
            return;
        }

        const formData = new FormData();

        Object.entries(form).forEach(([key, value]) => {
            formData.append(key, value);
        });

        if (imageFile) {
            formData.append("image", imageFile);
        }

        setSaving(true);

        try {
            const response = await api.post("/services", formData);

            setServices((previous) => [
                response.data.service,
                ...previous
            ]);

            resetForm();
            setShowForm(false);

            window.alert("Your service has been saved successfully!");
        } catch (err) {
            const message =
                err.response?.data?.message ||
                "Unable to save your service. Please try again.";

            setError(message);
            window.alert(message);
        } finally {
            setSaving(false);
        }
    };

    const filteredServices = services.filter((service) => {
        if (filter === "Published") return service.status === "active";
        if (filter === "Drafts") return service.status === "inactive";
        return true;
    });

    const getImageUrl = (url) => {
        if (!url) return "";

        if (url.startsWith("http://") || url.startsWith("https://")) {
            return url;
        }

        return `http://localhost:5000${url}`;
    };

    const formatPeso = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP"
        }).format(Number(amount || 0));

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-[1500px]">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">My services</h1>
                        <p className="mt-2 text-sm text-slate-400">
                            Manage the services you offer.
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
                        Add service
                    </button>
                </div>

                {error && (
                    <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                        {error}
                    </div>
                )}

                <div className="mb-6 flex flex-wrap gap-2">
                    {filters.map((item) => (
                        <button
                            type="button"
                            key={item}
                            onClick={() => setFilter(item)}
                            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                                filter === item
                                    ? "bg-[#20b6a9] text-white"
                                    : "border border-white/10 bg-white/[0.05] text-slate-400"
                            }`}
                        >
                            {item}
                        </button>
                    ))}

                    <span className="ml-auto self-center text-xs text-slate-400">
                        {services.length} services listed
                    </span>
                </div>

                <div className={`grid gap-6 ${showForm ? "xl:grid-cols-[1.3fr_0.9fr]" : "grid-cols-1"}`}>
                    <section className="space-y-4">
                        {loading ? (
                            <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.035] p-8 text-center text-sm text-slate-400">
                                Loading services...
                            </div>
                        ) : filteredServices.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.035] p-8 text-center">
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
                                    onClick={() => setShowForm(true)}
                                    className="mt-5 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
                                >
                                    + Create your first service
                                </button>
                            </div>
                        ) : (
                            <div className="grid gap-5 sm:grid-cols-2">
                                {filteredServices.map((service) => (
                                    <article
                                        key={service.id}
                                        className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] transition hover:border-[#20b6a9]/40"
                                    >
                                        {service.image_url ? (
                                            <img
                                                src={getImageUrl(service.image_url)}
                                                alt={service.title}
                                                className="h-44 w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-44 items-center justify-center bg-[#20b6a9]/10">
                                                <ImagePlus size={30} className="text-[#20b6a9]" />
                                            </div>
                                        )}

                                        <div className="p-5">
                                            <p className="mb-2 text-xs text-[#20b6a9]">
                                                {service.category}
                                            </p>
                                            <h3 className="font-semibold">
                                                {service.title}
                                            </h3>
                                            <p className="mt-2 text-sm text-slate-400">
                                                {service.description}
                                            </p>
                                            <p className="mt-4 border-t border-white/10 pt-3 text-sm font-semibold text-[#20b6a9]">
                                                {formatPeso(service.service_rate)}
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>

                    {showForm && (
                        <form
                            onSubmit={handleSubmit}
                            className="rounded-2xl border border-white/15 bg-white/[0.06] p-6"
                        >
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold">Add a service</h2>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Describe what you can offer.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        resetForm();
                                    }}
                                    className="text-slate-400 transition hover:text-[#20b6a9]"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <label className="mb-2 block text-sm">Service title</label>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                required
                                placeholder="e.g. Logo design"
                                className="mb-5 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]"
                            />

                            <label className="mb-2 block text-sm">Category</label>
                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                className="mb-5 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white"
                            >
                                <option>Design & Creative</option>
                                <option>Development</option>
                                <option>Writing & Business</option>
                                <option>Video & Animation</option>
                                <option>Tutoring & Learning</option>
                            </select>

                            <label className="mb-2 block text-sm">Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows="4"
                                placeholder="What does your service include?"
                                className="mb-5 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none focus:border-[#20b6a9]"
                            />

                            <label className="mb-2 block text-sm">Skills</label>
                            <input
                                name="skills_required"
                                value={form.skills_required}
                                onChange={handleChange}
                                placeholder="e.g. Canva, Photoshop"
                                className="mb-5 w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white"
                            />

                            <div>
                                <label className="mb-2 block text-sm">Rate (PHP)</label>
                                <input
                                    name="service_rate"
                                    value={form.service_rate}
                                    onChange={handleChange}
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    placeholder="e.g. 500"
                                    className="w-full rounded-xl border border-white/15 bg-[#101a1d] px-3 py-3 text-sm text-white"
                                />
                            </div>

                            <div className="my-5 rounded-xl border border-dashed border-white/20 p-5 text-center text-sm text-slate-400">
                                <ImagePlus className="mx-auto mb-2 text-[#20b6a9]" />

                                <p className="mb-3">
                                    Add sample images or files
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
                                    className="mx-auto flex items-center gap-2 rounded-lg border border-[#20b6a9]/40 px-4 py-2 text-xs font-semibold text-[#20b6a9] transition hover:bg-[#20b6a9]/10"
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
                                        if (fileInput.current) fileInput.current.value = "";
                                    }}
                                    placeholder="Paste image URL"
                                    className="w-full rounded-lg border border-white/15 bg-[#101a1d] px-3 py-2 text-xs text-white"
                                />

                                {preview && (
                                    <img
                                        src={preview}
                                        alt="Selected preview"
                                        className="mx-auto mt-4 max-h-40 rounded-lg object-cover"
                                    />
                                )}

                                {!preview && form.image_url && (
                                    <img
                                        src={form.image_url}
                                        alt="URL preview"
                                        className="mx-auto mt-4 max-h-40 rounded-lg object-cover"
                                    />
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full rounded-xl bg-[#20b6a9] py-3 text-sm font-bold text-white transition hover:bg-[#159b90] disabled:opacity-60"
                            >
                                {saving ? "Saving..." : "Save service"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
