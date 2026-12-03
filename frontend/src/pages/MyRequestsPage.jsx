
import { useEffect, useState, useCallback } from "react";
import {
    Inbox,
    Search,
    Clock3,
    CheckCircle2,
    Wrench
} from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function MyRequestsPage() {
    const { user } = useAuth();

    const [serviceRequests, setServiceRequests] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const [receivedApplications, setReceivedApplications] = useState([]);

    const [tab, setTab] = useState("Service requests");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [busyId, setBusyId] = useState(null);

    const [reviewTarget, setReviewTarget] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewFeedback, setReviewFeedback] = useState("");

    const [light, setLight] = useState(
        () => localStorage.getItem("skillspace-theme") === "light"
    );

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

    const modalTheme = light
        ? {
            panel: "border-[#dce3ed] bg-white text-[#172033]",
            muted: "text-[#64748b]",
            input: "border-[#dce3ed] bg-white text-[#172033] placeholder:text-slate-400",
            cancel: "border-[#dce3ed] text-[#475569] hover:bg-[#f1f5f9]"
        }
        : {
            panel: "border-white/10 bg-[#172326] text-white",
            muted: "text-slate-400",
            input: "border-white/15 bg-[#101a1d] text-white placeholder:text-slate-500",
            cancel: "border-white/15 text-slate-200 hover:bg-white/5"
        };

    // LOAD EACH SECTION INDEPENDENTLY
    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        const results = await Promise.allSettled([
            api.get("/service-requests"),
            api.get("/applications/mine"),
            api.get("/applications/received")
        ]);

        let failed = [];

        if (results[0].status === "fulfilled") {
            setServiceRequests(results[0].value.data.requests || []);
        } else {
            setServiceRequests([]);
            failed.push("service requests");
        }

        if (results[1].status === "fulfilled") {
            setMyApplications(results[1].value.data.applications || []);
        } else {
            setMyApplications([]);
            failed.push("your project applications");
        }

        if (results[2].status === "fulfilled") {
            setReceivedApplications(results[2].value.data.applications || []);
        } else {
            setReceivedApplications([]);
            failed.push("received project applications");
        }

        if (failed.length) {
            setError(
                `Unable to load: ${failed.join(", ")}. Check your backend or database connection.`
            );
        }

        setLoading(false);
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    // UPDATE PROJECT APPLICATION
    const updateApplication = async (id, status) => {
        setBusyId(id);
        setError("");
        setNotice("");

        try {
            const response = await api.put(
                `/applications/${id}/status`,
                { status }
            );

            setNotice(response.data.message || "Application updated.");
            await load();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update application."
            );
        } finally {
            setBusyId(null);
        }
    };

    // COMPLETE PROJECT
    const completeProject = async (projectId) => {
        setBusyId(`project-${projectId}`);
        setError("");
        setNotice("");

        try {
            const response = await api.put(
                `/projects/${projectId}/status`,
                { status: "completed" }
            );

            setNotice(response.data.message || "Project completed.");
            await load();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to complete this project."
            );
        } finally {
            setBusyId(null);
        }
    };

    // UPDATE SERVICE REQUEST
    const updateServiceRequest = async (id, status) => {
        setBusyId(`service-${id}`);
        setError("");
        setNotice("");

        try {
            const response = await api.put(
                `/service-requests/${id}/status`,
                { status }
            );

            setNotice(response.data.message || "Service request updated.");
            await load();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update service request."
            );
        } finally {
            setBusyId(null);
        }
    };

    // SUBMIT REVIEW
    const submitReview = async (event) => {
        event.preventDefault();

        if (!reviewTarget) return;

        setBusyId("review");
        setError("");
        setNotice("");

        try {
            await api.post("/reviews", {
                ...reviewTarget,
                rating: reviewRating,
                feedback: reviewFeedback
            });

            setNotice("Your review has been submitted. Thank you!");
            setReviewTarget(null);
            setReviewFeedback("");
            setReviewRating(5);

            await load();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit your review."
            );
        } finally {
            setBusyId(null);
        }
    };

    const isProvider = (item) =>
        Number(item.provider_id) === Number(user?.id);

    const pending =
        receivedApplications.filter(
            (item) => item.status === "pending"
        ).length +
        serviceRequests.filter(
            (item) => item.status === "pending"
        ).length;

    const accepted =
        receivedApplications.filter(
            (item) => item.status === "accepted"
        ).length +
        serviceRequests.filter(
            (item) =>
                item.status === "accepted" ||
                item.status === "in_progress"
        ).length;

    const total =
        receivedApplications.length +
        myApplications.length +
        serviceRequests.length;

    const formatPeso = (amount) => {
        if (amount === null || amount === undefined || amount === "") {
            return "Not specified";
        }

        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP"
        }).format(Number(amount));
    };

    const formatDate = (date) => {
        if (!date) return "Not specified";

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return "Not specified";

        return parsed.toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    };

    const statusStyle = (status) => {
        if (status === "rejected" || status === "cancelled") {
            return "bg-red-500/10 text-red-400";
        }

        if (status === "completed") {
            return "bg-blue-500/10 text-blue-400";
        }

        if (status === "in_progress") {
            return "bg-amber-500/10 text-amber-400";
        }

        if (status === "accepted") {
            return "bg-[#20b6a9]/10 text-[#20b6a9]";
        }

        return "bg-yellow-500/10 text-yellow-400";
    };

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-[1500px]">

                {/* PAGE HEADER */}
                <div className="mb-8">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#20b6a9]">
                        Your workspace
                    </p>

                    <h1 className="text-3xl font-bold sm:text-4xl">
                        My requests
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Track service requests and project applications,
                        whether you are hiring or applying.
                    </p>
                </div>

                {/* SUMMARY CARDS */}
                <div className="mb-6 grid gap-4 sm:grid-cols-3">
                    {[
                        {
                            label: "Pending",
                            value: pending,
                            icon: Clock3
                        },
                        {
                            label: "Accepted / Active",
                            value: accepted,
                            icon: CheckCircle2
                        },
                        {
                            label: "Total activity",
                            value: total,
                            icon: Inbox
                        }
                    ].map(({ label, value, icon: Icon }) => (
                        <div
                            key={label}
                            className="rounded-2xl border border-white/10 bg-white/[0.055] p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-400">
                                    {label}
                                </p>

                                <Icon
                                    size={20}
                                    className="text-[#20b6a9]"
                                />
                            </div>

                            <p className="mt-4 text-3xl font-bold">
                                {value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* TABS */}
                <div className="mb-5 flex flex-wrap gap-2">
                    {[
                        "Service requests",
                        "Received",
                        "My applications"
                    ].map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setTab(item)}
                            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                                tab === item
                                    ? "bg-[#20b6a9] text-white"
                                    : "border border-white/10 bg-white/[0.05] text-slate-400 hover:border-[#20b6a9]/50 hover:text-[#20b6a9]"
                            }`}
                        >
                            {item}
                            {item === "Service requests" && (
                                <span className="ml-2">
                                    ({serviceRequests.length})
                                </span>
                            )}
                            {item === "Received" && (
                                <span className="ml-2">
                                    ({receivedApplications.length})
                                </span>
                            )}
                            {item === "My applications" && (
                                <span className="ml-2">
                                    ({myApplications.length})
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* SUCCESS MESSAGE */}
                {notice && (
                    <div className="mb-4 flex items-center justify-between rounded-xl border border-[#20b6a9]/30 bg-[#20b6a9]/10 px-4 py-3 text-sm text-[#20b6a9]">
                        <span className="flex items-center gap-2">
                            <CheckCircle2 size={17} />
                            {notice}
                        </span>

                        <button
                            type="button"
                            onClick={() => setNotice("")}
                            className="text-lg"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="mb-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {/* CONTENT */}
                <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 sm:p-7">

                    {loading ? (
                        <p className="py-8 text-center text-sm text-slate-400">
                            Loading requests...
                        </p>
                    ) : tab === "Service requests" ? (

                        serviceRequests.length ? (
                            <div className="space-y-4">
                                {serviceRequests.map((item) => {
                                    const provider = isProvider(item);
                                    const busy = busyId === `service-${item.id}`;

                                    return (
                                        <article
                                            key={item.id}
                                            className="rounded-xl border border-white/10 p-4 sm:p-5"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div className="min-w-0 flex-1">
                                                    <p className="flex items-center gap-2 text-xs text-[#20b6a9]">
                                                        <Wrench size={14} />
                                                        Service request
                                                    </p>

                                                    <h3 className="mt-2 text-lg font-semibold">
                                                        {item.project_title || item.service_title || "Service request"}
                                                    </h3>

                                                    <p className="mt-1 text-sm text-slate-400">
                                                        Service: {item.service_title || "Service"}
                                                    </p>

                                                    <p className="mt-1 text-sm text-slate-400">
                                                        {provider
                                                            ? `Client: ${item.client_name || "Student"}`
                                                            : `Provider: ${item.provider_name || "Student"}`}
                                                    </p>
                                                </div>

                                                <span className={`h-fit rounded-full px-3 py-1 text-xs capitalize ${statusStyle(item.status)}`}>
                                                    {String(item.status || "pending").replace("_", " ")}
                                                </span>
                                            </div>

                                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                                <div>
                                                    <p className="text-xs font-semibold text-slate-400">
                                                        Project description
                                                    </p>
                                                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">
                                                        {item.project_description || item.project_details || "No description provided."}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs font-semibold text-slate-400">
                                                        Purpose
                                                    </p>
                                                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">
                                                        {item.purpose || "Not specified"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs font-semibold text-slate-400">
                                                        Required features
                                                    </p>
                                                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">
                                                        {item.required_features || "Not specified"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs font-semibold text-slate-400">
                                                        Preferred style / design
                                                    </p>
                                                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">
                                                        {item.preferred_style || "Not specified"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs font-semibold text-slate-400">
                                                        Budget
                                                    </p>
                                                    <p className="mt-1 text-sm text-slate-300">
                                                        {formatPeso(item.proposed_budget)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs font-semibold text-slate-400">
                                                        Expected deadline
                                                    </p>
                                                    <p className="mt-1 text-sm text-slate-300">
                                                        {formatDate(item.expected_deadline)}
                                                    </p>
                                                </div>
                                            </div>

                                            {item.additional_instructions && (
                                                <div className="mt-4">
                                                    <p className="text-xs font-semibold text-slate-400">
                                                        Additional instructions
                                                    </p>
                                                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">
                                                        {item.additional_instructions}
                                                    </p>
                                                </div>
                                            )}

                                            {item.reference_link && (
                                                <div className="mt-3">
                                                    <a
                                                        href={item.reference_link}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="break-all text-sm text-[#20b6a9] underline"
                                                    >
                                                        View reference link
                                                    </a>
                                                </div>
                                            )}

                                            <div className="mt-4 border-t border-white/10 pt-4">
                                                {provider && item.status === "pending" && (
                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            type="button"
                                                            disabled={busy}
                                                            onClick={() => updateServiceRequest(item.id, "accepted")}
                                                            className="rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#159b90] disabled:opacity-50"
                                                        >
                                                            {busy ? "Please wait..." : "Accept request"}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            disabled={busy}
                                                            onClick={() => updateServiceRequest(item.id, "rejected")}
                                                            className="rounded-lg border border-red-400/30 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                )}

                                                {provider && item.status === "accepted" && (
                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() => updateServiceRequest(item.id, "in_progress")}
                                                        className="rounded-lg border border-[#20b6a9]/40 px-4 py-2 text-xs font-semibold text-[#20b6a9] transition hover:bg-[#20b6a9]/10 disabled:opacity-50"
                                                    >
                                                        {busy ? "Please wait..." : "Start work"}
                                                    </button>
                                                )}

                                                {provider && item.status === "in_progress" && (
                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() => updateServiceRequest(item.id, "completed")}
                                                        className="rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#159b90] disabled:opacity-50"
                                                    >
                                                        {busy ? "Please wait..." : "Mark completed"}
                                                    </button>
                                                )}

                                                {!provider && item.status === "pending" && (
                                                    <p className="text-xs text-yellow-400">
                                                        Waiting for the service provider to respond.
                                                    </p>
                                                )}

                                                {!provider && item.status === "accepted" && (
                                                    <p className="text-xs text-[#20b6a9]">
                                                        Your request was accepted. Waiting for the provider to start work.
                                                    </p>
                                                )}

                                                {!provider && item.status === "in_progress" && (
                                                    <p className="text-xs text-amber-400">
                                                        Your service is currently in progress.
                                                    </p>
                                                )}

                                                {item.status === "rejected" && (
                                                    <p className="text-xs text-red-400">
                                                        This service request was rejected.
                                                    </p>
                                                )}

                                                {item.status === "completed" && (
                                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                                        <p className="text-xs text-blue-400">
                                                            This service request has been completed.
                                                        </p>

                                                        <button
                                                            type="button"
                                                            onClick={() => setReviewTarget({
                                                                service_request_id: item.id
                                                            })}
                                                            className="rounded-lg border border-amber-400/30 px-4 py-2 text-xs font-semibold text-amber-400 transition hover:bg-amber-400/10"
                                                        >
                                                            Leave a review
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <Empty />
                        )

                    ) : tab === "Received" ? (

                        receivedApplications.length ? (
                            <div className="space-y-4">
                                {receivedApplications.map((item) => (
                                    <article
                                        key={item.id}
                                        className="rounded-xl border border-white/10 p-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p className="text-xs text-[#20b6a9]">
                                                    Project application
                                                </p>

                                                <h3 className="mt-1 font-semibold">
                                                    {item.project_title}
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-400">
                                                    Applicant: {item.applicant_name || "Student"}
                                                </p>

                                                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">
                                                    {item.proposal || "No proposal included."}
                                                </p>

                                                {item.proposed_rate !== null && (
                                                    <p className="mt-2 text-xs text-slate-400">
                                                        Proposed rate: {formatPeso(item.proposed_rate)}
                                                    </p>
                                                )}
                                            </div>

                                            <span className={`h-fit rounded-full px-3 py-1 text-xs capitalize ${statusStyle(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </div>

                                        {item.status === "pending" && (
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    disabled={busyId === item.id}
                                                    onClick={() => updateApplication(item.id, "accepted")}
                                                    className="rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#159b90] disabled:opacity-50"
                                                >
                                                    Accept applicant
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={busyId === item.id}
                                                    onClick={() => updateApplication(item.id, "rejected")}
                                                    className="rounded-lg border border-red-400/30 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        )}

                                        {item.status === "accepted" &&
                                            item.project_status === "in_progress" && (
                                                <button
                                                    type="button"
                                                    disabled={busyId === `project-${item.project_id}`}
                                                    onClick={() => completeProject(item.project_id)}
                                                    className="mt-4 rounded-lg border border-[#20b6a9]/40 px-3 py-2 text-xs font-semibold text-[#20b6a9] transition hover:bg-[#20b6a9]/10 disabled:opacity-50"
                                                >
                                                    Mark project completed
                                                </button>
                                            )}

                                        {item.status === "accepted" &&
                                            item.project_status === "completed" && (
                                                <button
                                                    type="button"
                                                    onClick={() => setReviewTarget({
                                                        project_application_id: item.id
                                                    })}
                                                    className="mt-3 rounded-lg border border-amber-400/30 px-3 py-2 text-xs font-semibold text-amber-400 transition hover:bg-amber-400/10"
                                                >
                                                    Leave a review
                                                </button>
                                            )}
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <Empty />
                        )

                    ) : (

                        myApplications.length ? (
                            <div className="space-y-4">
                                {myApplications.map((item) => (
                                    <article
                                        key={item.id}
                                        className="rounded-xl border border-white/10 p-4"
                                    >
                                        <div className="flex flex-wrap justify-between gap-3">
                                            <div>
                                                <p className="text-xs text-[#20b6a9]">
                                                    Project application
                                                </p>

                                                <h3 className="mt-1 font-semibold">
                                                    {item.project_title}
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-400">
                                                    Project owner: {item.owner_name || "SkillSpace member"}
                                                </p>

                                                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">
                                                    {item.proposal || "No proposal."}
                                                </p>

                                                {item.proposed_rate !== null && (
                                                    <p className="mt-2 text-xs text-slate-400">
                                                        Proposed rate: {formatPeso(item.proposed_rate)}
                                                    </p>
                                                )}

                                                {item.status === "accepted" &&
                                                    item.project_status === "completed" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setReviewTarget({
                                                                project_application_id: item.id
                                                            })}
                                                            className="mt-3 rounded-lg border border-amber-400/30 px-3 py-2 text-xs font-semibold text-amber-400 transition hover:bg-amber-400/10"
                                                        >
                                                            Leave a review
                                                        </button>
                                                    )}
                                            </div>

                                            <span className={`h-fit rounded-full px-3 py-1 text-xs capitalize ${statusStyle(
                                                item.project_status === "completed"
                                                    ? "completed"
                                                    : item.status
                                            )}`}>
                                                {item.project_status === "completed"
                                                    ? "completed"
                                                    : item.status}
                                            </span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <Empty />
                        )
                    )}
                </section>
            </div>

            {/* REVIEW MODAL */}
            {reviewTarget && (
                <div
                    className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => setReviewTarget(null)}
                >
                    <form
                        onSubmit={submitReview}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="review-modal-title"
                        className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl transition-colors duration-200 ${modalTheme.panel}`}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <h2
                            id="review-modal-title"
                            className="text-lg font-bold"
                        >
                            Rate your experience
                        </h2>

                        <p className={`mt-2 text-sm ${modalTheme.muted}`}>
                            Your feedback helps students build trust in SkillSpace.
                        </p>

                        <label className="mb-2 mt-5 block text-sm font-semibold">
                            Rating
                        </label>

                        <select
                            value={reviewRating}
                            onChange={(event) => setReviewRating(Number(event.target.value))}
                            className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[#20b6a9] ${modalTheme.input}`}
                        >
                            {[5, 4, 3, 2, 1].map((value) => (
                                <option key={value} value={value}>
                                    {value} star{value > 1 ? "s" : ""}
                                </option>
                            ))}
                        </select>

                        <label className="mb-2 mt-4 block text-sm font-semibold">
                            Feedback (optional)
                        </label>

                        <textarea
                            value={reviewFeedback}
                            onChange={(event) => setReviewFeedback(event.target.value)}
                            rows={3}
                            className={`w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[#20b6a9] ${modalTheme.input}`}
                            placeholder="Share a few words about the experience..."
                        />

                        <div className="mt-5 flex gap-3">
                            <button
                                type="button"
                                disabled={busyId === "review"}
                                onClick={() => setReviewTarget(null)}
                                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${modalTheme.cancel} disabled:opacity-50`}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={busyId === "review"}
                                className="flex-1 rounded-xl bg-[#20b6a9] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#159b90] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {busyId === "review"
                                    ? "Submitting..."
                                    : "Submit review"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </DashboardLayout>
    );
}

function Empty() {
    return (
        <div className="py-10 text-center">
            <Inbox
                size={30}
                className="mx-auto mb-3 text-[#20b6a9]"
            />

            <h2 className="font-semibold">
                Nothing here yet
            </h2>

            <p className="mt-2 text-sm text-slate-400">
                New requests and applications will appear here.
            </p>

            <Link
                to="/explore"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
            >
                <Search size={16} />
                Explore SkillSpace
            </Link>
        </div>
    );
}
