
import { useEffect, useState } from "react";
import {
    Inbox,
    Search,
    Clock3,
    CheckCircle2,
    Wrench,
    Flag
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

    const [tab, setTab] = useState("Received");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [busyId, setBusyId] = useState(null);

    const [reviewTarget, setReviewTarget] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewFeedback, setReviewFeedback] = useState("");
    const [reportTarget, setReportTarget] = useState(null);
    const [reportCategory, setReportCategory] = useState("Harassment or inappropriate behavior");
    const [reportDescription, setReportDescription] = useState("");

    // THEME STATE
    const [light, setLight] = useState(
        () => localStorage.getItem("skillspace-theme") === "light"
    );

    // LISTEN FOR NAVBAR THEME CHANGES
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

    // THEME STYLES FOR MODAL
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

    // LOAD ALL REQUESTS
    const load = async () => {
        setLoading(true);
        setError("");

        try {
            const [requests, mine, received] = await Promise.all([
                api.get("/service-requests"),
                api.get("/applications/mine"),
                api.get("/applications/received")
            ]);

            setServiceRequests(requests.data.requests || []);
            setMyApplications(mine.data.applications || []);
            setReceivedApplications(received.data.applications || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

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

            setNotice(response.data.message);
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

            setNotice(response.data.message);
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

    // SUBMIT COMMUNITY REPORT TO THE ADMIN TEAM
    const submitReport = async (event) => {
        event.preventDefault();
        if (!reportTarget) return;

        setBusyId("report");
        setError("");
        setNotice("");

        try {
            await api.post("/reports", {
                reported_user_id: reportTarget.userId || null,
                concern_type: reportCategory,
                description: reportDescription.trim()
            });

            setNotice("Your report has been submitted to the SkillSpace admin team for review.");
            setReportTarget(null);
            setReportDescription("");
            setReportCategory("Harassment or inappropriate behavior");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to submit your report.");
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

            setNotice(response.data.message);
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

    const pending =
        receivedApplications.filter(
            (item) => item.status === "pending"
        ).length +
        serviceRequests.filter(
            (item) =>
                Number(item.provider_id) &&
                item.status === "pending"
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
                            label: "Accepted",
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
                        "Received",
                        "My applications",
                        "Service requests"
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

                {/* REQUEST CONTENT */}
                <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 sm:p-7">

                    {loading ? (
                        <p className="py-8 text-center text-sm text-slate-400">
                            Loading requests...
                        </p>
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

                                                <p className="mt-2 text-sm text-slate-300">
                                                    {item.proposal || "No proposal included."}
                                                </p>

                                                {item.proposed_rate !== null && (
                                                    <p className="mt-2 text-xs text-slate-400">
                                                        Proposed rate: ₱
                                                        {Number(item.proposed_rate).toLocaleString("en-PH")}
                                                    </p>
                                                )}
                                            </div>

                                            <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs capitalize text-[#20b6a9]">
                                                {item.status}
                                            </span>
                                        </div>

                                        {item.status === "pending" && (
                                            <div className="mt-4 flex gap-2">
                                                <button
                                                    disabled={busyId === item.id}
                                                    onClick={() => updateApplication(item.id, "accepted")}
                                                    className="rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#159b90] disabled:opacity-50"
                                                >
                                                    {busyId === item.id ? "Please wait..." : "Accept applicant"}
                                                </button>

                                                <button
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
                                                <div className="mt-3 flex flex-wrap items-center gap-3">
                                                    <p className="text-xs text-[#20b6a9]">
                                                        Accepted. This project is now marked in progress.
                                                    </p>

                                                    <button
                                                        type="button"
                                                        disabled={busyId === `project-${item.project_id}`}
                                                        onClick={() => completeProject(item.project_id)}
                                                        className="rounded-lg border border-[#20b6a9]/40 px-3 py-2 text-xs font-semibold text-[#20b6a9] transition hover:bg-[#20b6a9]/10 disabled:opacity-50"
                                                    >
                                                        Mark project completed
                                                    </button>
                                                </div>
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

                                        <button
                                            type="button"
                                            onClick={() => setReportTarget({ userId: item.applicant_id, name: item.applicant_name })}
                                            className="mt-3 ml-2 inline-flex items-center gap-2 rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10"
                                        >
                                            <Flag size={13} /> Report applicant
                                        </button>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <Empty />
                        )

                    ) : tab === "My applications" ? (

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

                                                <p className="mt-2 text-sm text-slate-300">
                                                    {item.proposal || "No proposal."}
                                                </p>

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

                                                <button
                                                    type="button"
                                                    onClick={() => setReportTarget({ userId: item.owner_id || item.user_id || null, name: item.owner_name })}
                                                    className="mt-3 ml-2 inline-flex items-center gap-2 rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10"
                                                >
                                                    <Flag size={13} /> Report project owner
                                                </button>
                                            </div>

                                            <span className="h-fit rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs capitalize text-[#20b6a9]">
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

                    ) : (

                        serviceRequests.length ? (
                            <div className="space-y-4">
                                {serviceRequests.map((item) => (
                                    <article
                                        key={item.id}
                                        className="rounded-xl border border-white/10 p-4"
                                    >
                                        <div className="flex flex-wrap justify-between gap-3">
                                            <div>
                                                <p className="flex items-center gap-2 text-xs text-[#20b6a9]">
                                                    <Wrench size={14} />
                                                    Service request
                                                </p>

                                                <h3 className="mt-1 font-semibold">
                                                    {item.service_title}
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-400">
                                                    {Number(item.provider_id) === Number(user?.id)
                                                        ? `Client: ${item.client_name || "Student"}`
                                                        : `Provider: ${item.provider_name || "Student"}`}
                                                </p>

                                                {item.project_title && (
                                                    <p className="mt-3 text-sm font-semibold">Project: {item.project_title}</p>
                                                )}

                                                {item.project_description && (
                                                    <p className="mt-2 text-sm text-slate-300">{item.project_description}</p>
                                                )}

                                                {item.purpose && (
                                                    <p className="mt-2 text-sm text-slate-300"><span className="font-semibold">Purpose:</span> {item.purpose}</p>
                                                )}

                                                {item.required_features && (
                                                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300"><span className="font-semibold">Requirements:</span> {item.required_features}</p>
                                                )}

                                                {item.preferred_style && (
                                                    <p className="mt-2 text-sm text-slate-300"><span className="font-semibold">Preferred style:</span> {item.preferred_style}</p>
                                                )}

                                                {!item.project_title && item.project_details && (
                                                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{item.project_details}</p>
                                                )}

                                                {item.expected_deadline && (
                                                    <p className="mt-2 text-xs text-slate-400">Deadline: {new Date(`${item.expected_deadline}T00:00:00`).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })}</p>
                                                )}

                                                {item.additional_instructions && (
                                                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300"><span className="font-semibold">Additional instructions:</span> {item.additional_instructions}</p>
                                                )}

                                                {item.reference_link && (
                                                    <p className="mt-2 break-all text-sm"><span className="font-semibold">Reference:</span> <a href={item.reference_link} target="_blank" rel="noreferrer" className="text-[#20b6a9] underline">{item.reference_link}</a></p>
                                                )}

                                                {item.proposed_budget !== null && (
                                                    <p className="mt-2 text-xs text-slate-400">
                                                        Budget: ₱
                                                        {Number(item.proposed_budget).toLocaleString("en-PH")}
                                                    </p>
                                                )}
                                            </div>

                                            <span className="h-fit rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs capitalize text-[#20b6a9]">
                                                {item.status}
                                            </span>
                                        </div>

                                        {Number(item.provider_id) === Number(user?.id) &&
                                            item.status === "pending" && (
                                                <div className="mt-4 flex gap-2">
                                                    <button
                                                        disabled={busyId === `service-${item.id}`}
                                                        onClick={() => updateServiceRequest(item.id, "accepted")}
                                                        className="rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#159b90] disabled:opacity-50"
                                                    >
                                                        Accept
                                                    </button>

                                                    <button
                                                        disabled={busyId === `service-${item.id}`}
                                                        onClick={() => updateServiceRequest(item.id, "rejected")}
                                                        className="rounded-lg border border-red-400/30 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}

                                        {Number(item.provider_id) === Number(user?.id) &&
                                            item.status === "accepted" && (
                                                <button
                                                    type="button"
                                                    onClick={() => updateServiceRequest(item.id, "in_progress")}
                                                    className="mt-4 rounded-lg border border-[#20b6a9]/40 px-4 py-2 text-xs font-semibold text-[#20b6a9] transition hover:bg-[#20b6a9]/10"
                                                >
                                                    Start work
                                                </button>
                                            )}

                                        {Number(item.provider_id) === Number(user?.id) &&
                                            item.status === "in_progress" && (
                                                <button
                                                    type="button"
                                                    onClick={() => updateServiceRequest(item.id, "completed")}
                                                    className="mt-4 rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#159b90]"
                                                >
                                                    Mark completed
                                                </button>
                                            )}

                                        {item.status === "completed" && (
                                            <button
                                                type="button"
                                                onClick={() => setReviewTarget({
                                                    service_request_id: item.id
                                                })}
                                                className="mt-4 rounded-lg border border-amber-400/30 px-4 py-2 text-xs font-semibold text-amber-400 transition hover:bg-amber-400/10"
                                            >
                                                Leave a review
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => setReportTarget({
                                                userId: Number(item.provider_id) === Number(user?.id) ? item.client_id : item.provider_id,
                                                name: Number(item.provider_id) === Number(user?.id) ? item.client_name : item.provider_name
                                            })}
                                            className="mt-4 ml-2 inline-flex items-center gap-2 rounded-lg border border-red-400/30 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10"
                                        >
                                            <Flag size={13} /> Report user
                                        </button>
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
                        onClick={(e) => e.stopPropagation()}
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
                            onChange={(e) => setReviewRating(Number(e.target.value))}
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
                            onChange={(e) => setReviewFeedback(e.target.value)}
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

            {/* REPORT USER MODAL: submitted reports appear in Admin > Reports */}
            {reportTarget && (
                <div
                    className="fixed inset-0 z-[160] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => busyId !== "report" && setReportTarget(null)}
                >
                    <form
                        onSubmit={submitReport}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="report-modal-title"
                        className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${modalTheme.panel}`}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-center gap-2">
                            <Flag className="text-red-400" size={20} />
                            <h2 id="report-modal-title" className="text-lg font-bold">Report a user</h2>
                        </div>
                        <p className={`mt-2 text-sm ${modalTheme.muted}`}>
                            {reportTarget.name ? `Report concerning ${reportTarget.name}.` : "Send this concern to the SkillSpace admin team."} Reports are private and start with Pending status until an admin reviews them.
                        </p>
                        <label className="mb-2 mt-5 block text-sm font-semibold">Reason for report</label>
                        <select
                            value={reportCategory}
                            onChange={(event) => setReportCategory(event.target.value)}
                            className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${modalTheme.input}`}
                        >
                            <option>Harassment or inappropriate behavior</option>
                            <option>Scam, fraud, or suspicious activity</option>
                            <option>Fake or misleading information</option>
                            <option>Spam or unwanted messages</option>
                            <option>Failure to deliver agreed work</option>
                            <option>Other concern</option>
                        </select>
                        <label className="mb-2 mt-4 block text-sm font-semibold">Explain what happened</label>
                        <textarea
                            required
                            minLength={10}
                            maxLength={5000}
                            rows={5}
                            value={reportDescription}
                            onChange={(event) => setReportDescription(event.target.value)}
                            placeholder="Include relevant details so the admin team can investigate..."
                            className={`w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#20b6a9] ${modalTheme.input}`}
                        />
                        <p className={`mt-1 text-right text-xs ${modalTheme.muted}`}>{reportDescription.length}/5000</p>
                        <div className="mt-5 flex gap-3">
                            <button
                                type="button"
                                disabled={busyId === "report"}
                                onClick={() => setReportTarget(null)}
                                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold ${modalTheme.cancel} disabled:opacity-50`}
                            >Cancel</button>
                            <button
                                type="submit"
                                disabled={busyId === "report" || reportDescription.trim().length < 10}
                                className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >{busyId === "report" ? "Submitting..." : "Submit report"}</button>
                        </div>
                    </form>
                </div>
            )}
        </DashboardLayout>
    );
}

// EMPTY STATE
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
