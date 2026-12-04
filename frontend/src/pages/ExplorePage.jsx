import { useEffect, useMemo, useState } from "react";
import {
    Search,
    SlidersHorizontal,
    ImagePlus,
    Star,
    Send,
    X
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

const categories = [
    "All categories",
    "Design & Creative",
    "Development",
    "Writing & Business",
    "Video & Animation",
    "Tutoring & Learning"
];

const peso = (amount) =>
    new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP"
    }).format(Number(amount || 0));

const imageUrl = (url) =>
    !url
        ? ""
        : /^https?:\/\//i.test(url)
            ? url
            : `http://localhost:5000${url}`;

export default function ExplorePage() {
    const [tab, setTab] = useState("Services");
    const [category, setCategory] = useState("All categories");
    const [search, setSearch] = useState("");
    const [minBudget, setMinBudget] = useState("");
    const [maxBudget, setMaxBudget] = useState("");
    const [availableOnly, setAvailableOnly] = useState(false);
    const [minRating, setMinRating] = useState(0);

    const [services, setServices] = useState([]);
    const [freelancers, setFreelancers] = useState([]);
    const [projects, setProjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selected, setSelected] = useState(null);

    const [proposal, setProposal] = useState("");
    const [proposedRate, setProposedRate] = useState("");
    const [serviceRequestForm, setServiceRequestForm] = useState({
        project_title: "",
        project_description: "",
        purpose: "",
        required_features: "",
        preferred_style: "",
        expected_deadline: "",
        additional_instructions: "",
        reference_link: ""
    });
    const [sending, setSending] = useState(false);
    const [notice, setNotice] = useState("");
    const [showConfirmation, setShowConfirmation] = useState(false);

    // THEME STATE
    const [light, setLight] = useState(
        () =>
            document.documentElement.dataset.workspaceTheme === "light" ||
            document.body.dataset.workspaceTheme === "light" ||
            localStorage.getItem("skillspace-theme") === "light"
    );

    // KEEP EXPLORE SYNCHRONIZED WITH NAVBAR AND DASHBOARDLAYOUT
    useEffect(() => {
        const syncTheme = (event) => {
            const currentTheme =
                event.detail?.theme ||
                document.documentElement.dataset.workspaceTheme ||
                document.body.dataset.workspaceTheme ||
                localStorage.getItem("skillspace-theme") ||
                "dark";

            setLight(currentTheme === "light");
        };

        window.addEventListener("skillspace-theme-change", syncTheme);

        syncTheme({ detail: {} });

        return () => {
            window.removeEventListener(
                "skillspace-theme-change",
                syncTheme
            );
        };
    }, []);

    // THEME STYLES
    const theme = light
        ? {
            page: "text-[#172033]",
            card: "border-[#dce3ed] bg-white",
            cardHover: "hover:border-[#20b6a9]/50",
            panel: "border-[#dce3ed] bg-white",
            muted: "text-[#64748b]",
            secondary: "text-[#475569]",
            input: "border-[#dce3ed] bg-white text-[#172033] placeholder:text-[#94a3b8]",
            divider: "border-[#e2e8f0]",
            inactiveTab: "text-[#64748b]",
            radioLabel: "text-[#475569]",
            imagePlaceholder: "bg-gradient-to-br from-[#e9f8f6] to-[#dff4f1]",
            modal: "border-[#dce3ed] bg-white text-[#172033]",
            modalInput: "border-[#dce3ed] bg-white text-[#172033] placeholder:text-[#94a3b8]",
            cancelButton: "border-[#dce3ed] text-[#475569] hover:bg-[#f1f5f9]",
            empty: "border-[#dce3ed] bg-white"
        }
        : {
            page: "text-white",
            card: "border-white/10 bg-white/[0.055]",
            cardHover: "hover:border-[#20b6a9]/40",
            panel: "border-white/15 bg-white/[0.055]",
            muted: "text-slate-400",
            secondary: "text-slate-300",
            input: "border-white/15 bg-[#101a1d] text-white placeholder:text-slate-500",
            divider: "border-white/15",
            inactiveTab: "text-slate-400",
            radioLabel: "text-slate-300",
            imagePlaceholder: "bg-gradient-to-br from-[#1c3033] to-[#111d20]",
            modal: "border-white/10 bg-[#172326] text-white",
            modalInput: "border-white/15 bg-[#101a1d] text-white placeholder:text-slate-500",
            cancelButton: "border-white/15 text-slate-200 hover:bg-white/5",
            empty: "border-white/20 bg-white/[0.035]"
        };

    // LOAD EXPLORE DATA
    const loadExplore = async () => {
        setLoading(true);
        setError("");

        try {
            const [
                serviceRes,
                freelancerRes,
                projectRes
            ] = await Promise.all([
                api.get("/explore/services"),
                api.get("/explore/freelancers"),
                api.get("/explore/projects")
            ]);

            setServices(serviceRes.data.services || []);
            setFreelancers(freelancerRes.data.freelancers || []);
            setProjects(projectRes.data.projects || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load Explore listings."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadExplore();
    }, []);

    // SEARCH FILTER
    const matchesSearch = (values) => {
        const query = search.trim().toLowerCase();

        return (
            !query ||
            values
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(query)
                )
        );
    };

    // FILTER SERVICES
    const filteredServices = useMemo(
        () =>
            services.filter((item) => {
                const rate = Number(item.service_rate || 0);

                return (
                    (category === "All categories" ||
                        item.category === category) &&
                    matchesSearch([
                        item.title,
                        item.description,
                        item.category,
                        item.skills_required,
                        item.creator_name
                    ]) &&
                    (minBudget === "" ||
                        rate >= Number(minBudget)) &&
                    (maxBudget === "" ||
                        rate <= Number(maxBudget)) &&
                    (!availableOnly ||
                        item.status === "active") &&
                    Number(item.average_rating || 0) >= minRating
                );
            }),
        [
            services,
            category,
            search,
            minBudget,
            maxBudget,
            availableOnly,
            minRating
        ]
    );

    // FILTER PROJECTS
    const filteredProjects = useMemo(
        () =>
            projects.filter((item) =>
                (category === "All categories" ||
                    item.category === category) &&
                matchesSearch([
                    item.title,
                    item.description,
                    item.category,
                    item.required_skills,
                    item.creator_name
                ]) &&
                (minBudget === "" ||
                    Number(item.budget || 0) >= Number(minBudget)) &&
                (maxBudget === "" ||
                    Number(item.budget || 0) <= Number(maxBudget))
            ),
        [projects, category, search, minBudget, maxBudget]
    );

    // FILTER FREELANCERS
    const filteredFreelancers = useMemo(
        () =>
            freelancers.filter((person) =>
                matchesSearch([
                    person.full_name,
                    person.bio,
                    person.skills
                ]) &&
                Number(person.average_rating || 0) >= minRating
            ),
        [freelancers, search, minRating]
    );

    // SUBMIT SERVICE REQUEST OR PROJECT APPLICATION
    // Service requests are reviewed first, then saved only after confirmation.
    const submitRequest = async (event) => {
        event.preventDefault();
        if (!selected || sending) return;
        setError("");
        setNotice("");

        if (tab === "Projects") {
            setSending(true);
            try {
                await api.post(`/projects/${selected.id}/applications`, {
                    proposal,
                    proposed_rate: proposedRate === "" ? null : Number(proposedRate)
                });
                setNotice("Your project application has been submitted.");
                setSelected(null);
                setProposal("");
                setProposedRate("");
            } catch (err) {
                console.error("Project application error:", err.response?.data || err);
                setError(err.response?.data?.message || "Unable to submit your application.");
            } finally {
                setSending(false);
            }
            return;
        }

        if (!serviceRequestForm.project_title.trim()) {
            setError("Project title is required.");
            return;
        }
        if (!serviceRequestForm.project_description.trim()) {
            setError("Project description is required.");
            return;
        }
        if (proposedRate !== "" && (!Number.isFinite(Number(proposedRate)) || Number(proposedRate) < 0)) {
            setError("Please enter a valid budget.");
            return;
        }
        if (serviceRequestForm.reference_link.trim() && !/^https?:\/\//i.test(serviceRequestForm.reference_link.trim())) {
            setError("Reference link must start with http:// or https://.");
            return;
        }
        setShowConfirmation(true);
    };

    const confirmServiceRequest = async () => {
        if (!selected || tab !== "Services" || sending) return;
        setSending(true);
        setError("");
        setNotice("");
        try {
            const projectDetails = [
                serviceRequestForm.project_description,
                serviceRequestForm.purpose,
                serviceRequestForm.required_features,
                serviceRequestForm.preferred_style,
                serviceRequestForm.additional_instructions
            ].filter((value) => value && value.trim()).join("\n\n");

            const payload = {
                service_id: Number(selected.id),
                project_title: serviceRequestForm.project_title.trim(),
                project_description: serviceRequestForm.project_description.trim(),
                purpose: serviceRequestForm.purpose.trim(),
                required_features: serviceRequestForm.required_features.trim(),
                preferred_style: serviceRequestForm.preferred_style.trim(),
                expected_deadline: serviceRequestForm.expected_deadline || null,
                additional_instructions: serviceRequestForm.additional_instructions.trim(),
                reference_link: serviceRequestForm.reference_link.trim(),
                project_details: projectDetails,
                proposed_budget: proposedRate === "" ? null : Number(proposedRate)
            };

            const response = await api.post("/service-requests", payload);
            setNotice(response.data?.message || "Your service request has been sent successfully.");
            setShowConfirmation(false);
            setSelected(null);
            setProposedRate("");
            setServiceRequestForm({
                project_title: "", project_description: "", purpose: "",
                required_features: "", preferred_style: "", expected_deadline: "",
                additional_instructions: "", reference_link: ""
            });
        } catch (err) {
            console.error("Service request submission failed:", err.response?.data || err);
            setError(err.response?.data?.message || "Unable to send your service request. Please try again.");
            // Keep all form answers so the client can correct or retry.
            setShowConfirmation(false);
        } finally {
            setSending(false);
        }
    };

    // RESET FILTERS
    const resetFilters = () => {
        setCategory("All categories");
        setMinBudget("");
        setMaxBudget("");
        setAvailableOnly(false);
        setMinRating(0);
        setSearch("");
    };

    return (
        <DashboardLayout>
            <div className={`mx-auto max-w-[1500px] ${theme.page}`}>

                {/* PAGE HEADER */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">
                        Find a Skill, Meet your People.
                    </h1>

                    <p className="mt-2 text-sm text-[#20b6a9]">
                        Explore services, projects, and student talent.
                    </p>
                </div>

                {/* SEARCH BAR */}
                <form
                    onSubmit={(event) => event.preventDefault()}
                    className="mb-7 flex flex-col gap-3 sm:flex-row"
                >
                    <div className={`flex flex-1 items-center gap-3 rounded-xl border px-4 ${theme.input}`}>
                        <Search className="shrink-0 text-slate-400" />

                        <input
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder='Try "brand design" or "portfolio website"'
                            className="w-full bg-transparent py-4 text-sm outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        className="rounded-xl bg-[#20b6a9] px-9 py-4 font-semibold text-white transition hover:bg-[#159b90]"
                    >
                        Search
                    </button>
                </form>

                {/* TABS */}
                <div className={`mb-6 flex items-center gap-6 border-b ${theme.divider}`}>
                    {["Services", "Freelancers", "Projects"].map(
                        (item) => (
                            <button
                                key={item}
                                type="button"
                                onClick={() => setTab(item)}
                                className={`border-b-2 px-1 pb-3 text-sm font-semibold transition ${
                                    tab === item
                                        ? "border-[#20b6a9] text-[#20b6a9]"
                                        : `border-transparent ${theme.inactiveTab}`
                                }`}
                            >
                                {item}
                            </button>
                        )
                    )}

                    <span className={`ml-auto hidden text-xs sm:block ${theme.muted}`}>
                        Explore together. Create something better.
                    </span>
                </div>

                {/* FILTERS AND RESULTS */}
                <div className="grid gap-6 lg:grid-cols-[250px_1fr]">

                    {/* FILTER SIDEBAR */}
                    <aside className={`h-fit rounded-2xl border p-5 ${theme.panel}`}>
                        <div className={`mb-5 flex items-center justify-between border-b pb-5 ${theme.divider}`}>
                            <h2 className="font-semibold">
                                Filters
                            </h2>

                            <button
                                type="button"
                                onClick={resetFilters}
                                className="text-xs text-[#20b6a9]"
                            >
                                Reset all
                            </button>
                        </div>

                        {/* CATEGORY */}
                        <div className={`border-b pb-5 ${theme.divider}`}>
                            <h3 className="mb-4 text-sm font-semibold">
                                Category
                            </h3>

                            <div className="space-y-4">
                                {categories.map((item) => (
                                    <label
                                        key={item}
                                        className={`flex cursor-pointer items-center gap-3 text-sm ${theme.radioLabel}`}
                                    >
                                        <input
                                            type="radio"
                                            name="category"
                                            checked={category === item}
                                            onChange={() =>
                                                setCategory(item)
                                            }
                                            className="accent-[#20b6a9]"
                                        />

                                        {item}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* BUDGET */}
                        <div className={`mt-6 border-b pb-5 ${theme.divider}`}>
                            <h3 className="mb-4 text-sm font-semibold">
                                Budget (PHP)
                            </h3>

                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="number"
                                    min="0"
                                    value={minBudget}
                                    onChange={(event) =>
                                        setMinBudget(event.target.value)
                                    }
                                    placeholder="₱ Min"
                                    className={`w-full rounded-lg border px-3 py-2 text-xs outline-none ${theme.input}`}
                                />

                                <input
                                    type="number"
                                    min="0"
                                    value={maxBudget}
                                    onChange={(event) =>
                                        setMaxBudget(event.target.value)
                                    }
                                    placeholder="₱ Max"
                                    className={`w-full rounded-lg border px-3 py-2 text-xs outline-none ${theme.input}`}
                                />
                            </div>
                        </div>

                        {/* AVAILABILITY */}
                        {tab === "Services" && (
                            <div className={`mt-6 border-b pb-5 ${theme.divider}`}>
                                <h3 className="mb-4 text-sm font-semibold">
                                    Availability
                                </h3>

                                <label className={`flex items-center gap-3 text-sm ${theme.radioLabel}`}>
                                    <input
                                        type="checkbox"
                                        checked={availableOnly}
                                        onChange={(event) =>
                                            setAvailableOnly(event.target.checked)
                                        }
                                        className="accent-[#20b6a9]"
                                    />

                                    Available now
                                </label>
                            </div>
                        )}

                        {/* RATING */}
                        <div className="mt-6">
                            <h3 className="mb-4 text-sm font-semibold">
                                Rating
                            </h3>

                            <div className="space-y-3">
                                {[
                                    { label: "Any rating", value: 0 },
                                    { label: "4 stars & up", value: 4 },
                                    { label: "5 stars only", value: 5 }
                                ].map((rating) => (
                                    <label
                                        key={rating.value}
                                        className={`flex items-center gap-3 text-sm ${theme.radioLabel}`}
                                    >
                                        <input
                                            type="radio"
                                            name="rating"
                                            checked={minRating === rating.value}
                                            onChange={() =>
                                                setMinRating(rating.value)
                                            }
                                            className="accent-[#20b6a9]"
                                        />

                                        {rating.label}
                                    </label>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* RESULTS */}
                    <section>
                        <div className="mb-4 flex items-center justify-between">
                            <p className={`text-sm ${theme.muted}`}>
                                {loading
                                    ? "Loading listings..."
                                    : tab === "Services"
                                        ? `${filteredServices.length} services found`
                                        : tab === "Projects"
                                            ? `${filteredProjects.length} projects found`
                                            : `${filteredFreelancers.length} students found`}
                            </p>

                            <span className={`flex items-center gap-2 text-xs ${theme.muted}`}>
                                <SlidersHorizontal size={15} />
                                Recommended
                            </span>
                        </div>

                        {/* NOTICE */}
                        {notice && (
                            <div className="mb-4 rounded-xl border border-[#20b6a9]/30 bg-[#20b6a9]/10 px-4 py-3 text-sm text-[#20b6a9]">
                                {notice}

                                <button
                                    type="button"
                                    onClick={() => setNotice("")}
                                    className="float-right"
                                >
                                    ×
                                </button>
                            </div>
                        )}

                        {/* ERROR */}
                        {error && (
                            <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                                {error}
                            </div>
                        )}

                        {/* LOADING */}
                        {loading ? (
                            <div className={`rounded-2xl border p-8 text-center text-sm ${theme.empty} ${theme.muted}`}>
                                Loading Explore...
                            </div>
                        ) : tab === "Services" ? (

                            /* SERVICES */
                            filteredServices.length ? (
                                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                    {filteredServices.map((service) => (
                                        <article
                                            key={service.id}
                                            className={`overflow-hidden rounded-2xl border transition ${theme.card} ${theme.cardHover}`}
                                        >
                                            {/* SERVICE IMAGE */}
                                            {service.image_url ? (
                                                <img
                                                    src={imageUrl(service.image_url)}
                                                    alt={service.title}
                                                    className="aspect-[4/3] w-full object-cover"
                                                />
                                            ) : (
                                                <div className={`flex aspect-[4/3] items-center justify-center ${theme.imagePlaceholder}`}>
                                                    <ImagePlus
                                                        size={34}
                                                        className="text-[#20b6a9]"
                                                    />
                                                </div>
                                            )}

                                            <div className="p-4">
                                                <div className="mb-3 flex items-center justify-between gap-2">
                                                    <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-[10px] text-[#20b6a9]">
                                                        {service.category || "Student work"}
                                                    </span>

                                                    <span className="flex items-center gap-1 text-xs text-amber-400">
                                                        <Star size={13} />
                                                        {Number(service.average_rating || 0).toFixed(1)}
                                                        {" "}({service.review_count || 0})
                                                    </span>
                                                </div>

                                                <h3 className="font-semibold">
                                                    {service.title}
                                                </h3>

                                                <p className={`mt-2 text-xs ${theme.muted}`}>
                                                    {service.description || "No description provided."}
                                                </p>

                                                <p className={`mt-3 text-xs ${theme.muted}`}>
                                                    By {service.creator_name || "SkillSpace student"}
                                                </p>

                                                <div className={`mt-4 flex items-center justify-between border-t pt-3 ${theme.divider}`}>
                                                    <strong className="text-sm text-[#20b6a9]">
                                                        {peso(service.service_rate)}
                                                    </strong>

                                                    <button
                                                        type="button"
                                                        onClick={() => setSelected(service)}
                                                        className="rounded-lg bg-[#20b6a9] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#159b90]"
                                                    >
                                                        Request service
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <Empty title="No services found" light={light} />
                            )

                        ) : tab === "Projects" ? (

                            /* PROJECTS */
                            filteredProjects.length ? (
                                <div className="grid gap-5 sm:grid-cols-2">
                                    {filteredProjects.map((project) => (
                                        <article
                                            key={project.id}
                                            className={`rounded-2xl border p-5 transition ${theme.card} ${theme.cardHover}`}
                                        >
                                            <div className="mb-3 flex items-center justify-between gap-2">
                                                <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-[10px] text-[#20b6a9]">
                                                    {project.category || "Student project"}
                                                </span>

                                                <span className={`text-xs ${theme.muted}`}>
                                                    {project.application_count || 0} applicants
                                                </span>
                                            </div>

                                            <h3 className="font-semibold">
                                                {project.title}
                                            </h3>

                                            <p className={`mt-2 text-sm ${theme.muted}`}>
                                                {project.description}
                                            </p>

                                            <p className={`mt-3 text-xs ${theme.muted}`}>
                                                Posted by {project.creator_name || "SkillSpace student"}
                                            </p>

                                            <div className={`mt-4 flex items-center justify-between border-t pt-3 ${theme.divider}`}>
                                                <strong className="text-sm text-[#20b6a9]">
                                                    {peso(project.budget)}
                                                </strong>

                                                <button
                                                    type="button"
                                                    onClick={() => setSelected(project)}
                                                    className="rounded-lg bg-[#20b6a9] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#159b90]"
                                                >
                                                    Apply
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <Empty title="No open projects found" light={light} />
                            )

                        ) : (

                            /* FREELANCERS */
                            filteredFreelancers.length ? (
                                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                    {filteredFreelancers.map((person) => (
                                        <article
                                            key={person.user_id}
                                            className={`rounded-2xl border p-5 transition ${theme.card} ${theme.cardHover}`}
                                        >
                                            <div className="mb-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#20b6a9]/10 text-xl font-bold text-[#20b6a9]">
                                                {person.profile_image ? (
                                                    <img
                                                        src={imageUrl(person.profile_image)}
                                                        alt={person.full_name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    (person.full_name || "S")
                                                        .charAt(0)
                                                        .toUpperCase()
                                                )}
                                            </div>

                                            <h3 className="font-semibold">
                                                {person.full_name || "SkillSpace Student"}
                                            </h3>

                                            <p className="mt-2 flex items-center gap-1 text-xs text-amber-400">
                                                <Star size={13} />
                                                {Number(person.average_rating || 0).toFixed(1)}
                                                {" "}({person.review_count || 0} reviews)
                                            </p>

                                            <p className={`mt-2 text-sm ${theme.muted}`}>
                                                {person.bio || "Student creator on SkillSpace."}
                                            </p>

                                            {person.skills && (
                                                <p className={`mt-3 text-xs ${theme.muted}`}>
                                                    Skills: {person.skills}
                                                </p>
                                            )}

                                            <p className={`mt-4 border-t pt-3 text-xs text-[#20b6a9] ${theme.divider}`}>
                                                {person.service_count || 0} active service(s)
                                            </p>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <Empty title="No student profiles found" light={light} />
                            )
                        )}
                    </section>
                </div>
            </div>

            {/* REQUEST / APPLICATION MODAL */}
            {selected && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => setSelected(null)}
                >
                    <form
                        onSubmit={submitRequest}
                        className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${theme.modal}`}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold">
                                    {tab === "Projects"
                                        ? "Apply to project"
                                        : "Request this service"}
                                </h2>

                                <p className={`mt-1 text-xs ${theme.muted}`}>
                                    {selected.title}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelected(null)}
                                className={theme.muted}
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {tab === "Projects" ? (
                            <>
                                <label className="mb-2 block text-sm">Your proposal</label>
                                <textarea
                                    value={proposal}
                                    onChange={(event) => setProposal(event.target.value)}
                                    rows="4"
                                    required
                                    placeholder="Explain why you are a good fit for this project..."
                                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                />

                                <label className="mb-2 mt-4 block text-sm">Your proposed rate (₱)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={proposedRate}
                                    onChange={(event) => setProposedRate(event.target.value)}
                                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                    placeholder="Optional"
                                />
                            </>
                        ) : (
                            <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
                                <p className={`text-xs ${theme.muted}`}>
                                    Tell the service provider exactly what you need. These details will be visible in My Requests.
                                </p>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">Project title *</label>
                                    <input
                                        required
                                        maxLength={200}
                                        value={serviceRequestForm.project_title}
                                        onChange={(event) => setServiceRequestForm({ ...serviceRequestForm, project_title: event.target.value })}
                                        placeholder="e.g. Create a logo for my small business"
                                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">Project description *</label>
                                    <textarea
                                        required
                                        rows={3}
                                        value={serviceRequestForm.project_description}
                                        onChange={(event) => setServiceRequestForm({ ...serviceRequestForm, project_description: event.target.value })}
                                        placeholder="Describe the work you want the provider to do..."
                                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">Purpose / intended use</label>
                                    <textarea
                                        rows={2}
                                        value={serviceRequestForm.purpose}
                                        onChange={(event) => setServiceRequestForm({ ...serviceRequestForm, purpose: event.target.value })}
                                        placeholder="What will this project be used for?"
                                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">Required features / specifications</label>
                                    <textarea
                                        rows={3}
                                        value={serviceRequestForm.required_features}
                                        onChange={(event) => setServiceRequestForm({ ...serviceRequestForm, required_features: event.target.value })}
                                        placeholder="List the features, content, size, pages, deliverables, or other requirements..."
                                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">Preferred design / style</label>
                                    <input
                                        value={serviceRequestForm.preferred_style}
                                        onChange={(event) => setServiceRequestForm({ ...serviceRequestForm, preferred_style: event.target.value })}
                                        placeholder="e.g. Minimalist, modern, colorful, formal"
                                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                    />
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold">Budget (₱)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={proposedRate}
                                            onChange={(event) => setProposedRate(event.target.value)}
                                            placeholder="Your budget"
                                            className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold">Expected deadline</label>
                                        <input
                                            type="date"
                                            min={new Date().toISOString().split("T")[0]}
                                            value={serviceRequestForm.expected_deadline}
                                            onChange={(event) => setServiceRequestForm({ ...serviceRequestForm, expected_deadline: event.target.value })}
                                            className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">Additional instructions</label>
                                    <textarea
                                        rows={2}
                                        value={serviceRequestForm.additional_instructions}
                                        onChange={(event) => setServiceRequestForm({ ...serviceRequestForm, additional_instructions: event.target.value })}
                                        placeholder="Anything else the provider should know?"
                                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">Reference link (optional)</label>
                                    <input
                                        type="url"
                                        value={serviceRequestForm.reference_link}
                                        onChange={(event) => setServiceRequestForm({ ...serviceRequestForm, reference_link: event.target.value })}
                                        placeholder="https://example.com/reference"
                                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${theme.modalInput}`}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="mt-5 flex gap-3">
                            <button
                                type="button"
                                onClick={() => { setSelected(null); setShowConfirmation(false); setError(""); }}
                                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${theme.cancelButton}`}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={sending}
                                className="flex-1 rounded-xl bg-[#20b6a9] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#159b90] disabled:opacity-60"
                            >
                                <Send size={15} className="mr-2 inline" />
                                {tab === "Services" ? "Review request" : (sending ? "Sending..." : "Submit")}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* SERVICE REQUEST CONFIRMATION */}
            {showConfirmation && selected && tab === "Services" && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => !sending && setShowConfirmation(false)}>
                    <div className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl ${theme.modal}`} onClick={(event) => event.stopPropagation()}>
                        <h2 className="text-xl font-bold">Confirm your service request</h2>
                        <p className={`mt-2 text-sm ${theme.muted}`}>Review your answers before sending them to the service provider.</p>
                        <div className="mt-5 max-h-[55vh] space-y-4 overflow-y-auto pr-2">
                            <div><p className={`text-xs ${theme.muted}`}>Service</p><p className="font-semibold">{selected.title}</p></div>
                            <div><p className={`text-xs ${theme.muted}`}>Project title</p><p className="font-semibold">{serviceRequestForm.project_title || "Not specified"}</p></div>
                            <div><p className={`text-xs ${theme.muted}`}>Project description</p><p className="whitespace-pre-wrap text-sm">{serviceRequestForm.project_description || "Not specified"}</p></div>
                            <div><p className={`text-xs ${theme.muted}`}>Purpose / intended use</p><p className="whitespace-pre-wrap text-sm">{serviceRequestForm.purpose || "Not specified"}</p></div>
                            <div><p className={`text-xs ${theme.muted}`}>Required features / specifications</p><p className="whitespace-pre-wrap text-sm">{serviceRequestForm.required_features || "Not specified"}</p></div>
                            <div><p className={`text-xs ${theme.muted}`}>Preferred design / style</p><p className="whitespace-pre-wrap text-sm">{serviceRequestForm.preferred_style || "Not specified"}</p></div>
                            <div className="grid grid-cols-2 gap-4"><div><p className={`text-xs ${theme.muted}`}>Budget</p><p className="text-sm font-semibold">{proposedRate === "" ? "Not specified" : peso(proposedRate)}</p></div><div><p className={`text-xs ${theme.muted}`}>Expected deadline</p><p className="text-sm font-semibold">{serviceRequestForm.expected_deadline || "Not specified"}</p></div></div>
                            <div><p className={`text-xs ${theme.muted}`}>Additional instructions</p><p className="whitespace-pre-wrap text-sm">{serviceRequestForm.additional_instructions || "Not specified"}</p></div>
                            <div><p className={`text-xs ${theme.muted}`}>Reference link</p>{serviceRequestForm.reference_link ? <a href={serviceRequestForm.reference_link} target="_blank" rel="noreferrer" className="break-all text-sm text-[#20b6a9] underline">{serviceRequestForm.reference_link}</a> : <p className="text-sm">Not specified</p>}</div>
                        </div>
                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                            <button type="button" disabled={sending} onClick={() => setShowConfirmation(false)} className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold ${theme.cancelButton} disabled:opacity-50`}>Go back and edit</button>
                            <button type="button" disabled={sending} onClick={confirmServiceRequest} className="flex-1 rounded-xl bg-[#20b6a9] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#159b90] disabled:cursor-not-allowed disabled:opacity-60">{sending ? "Sending..." : "Confirm and Send"}</button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}

// EMPTY STATE
function Empty({ title, light }) {
    return (
        <div
            className={`rounded-2xl border border-dashed p-10 text-center ${
                light
                    ? "border-[#dce3ed] bg-white"
                    : "border-white/20 bg-white/[0.035]"
            }`}
        >
            <ImagePlus
                size={34}
                className="mx-auto mb-3 text-[#20b6a9]"
            />

            <h3 className="font-semibold">
                {title}
            </h3>

            <p className={`mt-2 text-sm ${light ? "text-[#64748b]" : "text-slate-400"}`}>
                Try another search or category.
            </p>
        </div>
    );
}