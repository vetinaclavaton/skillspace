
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
    const [workTarget, setWorkTarget] = useState(null);
    const [workUrl, setWorkUrl] = useState("");
    const [workNote, setWorkNote] = useState("");
    const [reviewWorkTarget, setReviewWorkTarget] = useState(null);
    const [reviewDecision, setReviewDecision] = useState("approve");
    const [revisionFeedback, setRevisionFeedback] = useState("");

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
            // Load each workspace independently. A failed service-request query
            // must not hide project applications (and vice versa).
            const results = await Promise.allSettled([
                api.get("/service-requests"),
                api.get("/applications/mine"),
                api.get("/applications/received")
            ]);

            const [requestsResult, mineResult, receivedResult] = results;
            const loadErrors = [];

            if (requestsResult.status === "fulfilled") {
                setServiceRequests(Array.isArray(requestsResult.value.data?.requests)
                    ? requestsResult.value.data.requests : []);
            } else {
                setServiceRequests([]);
                loadErrors.push("Service requests could not be loaded.");
                console.error("Load service requests:", requestsResult.reason?.response?.data || requestsResult.reason);
            }

            if (mineResult.status === "fulfilled") {
                setMyApplications(Array.isArray(mineResult.value.data?.applications)
                    ? mineResult.value.data.applications : []);
            } else {
                setMyApplications([]);
                loadErrors.push("Your project applications could not be loaded.");
                console.error("Load my applications:", mineResult.reason?.response?.data || mineResult.reason);
            }

            if (receivedResult.status === "fulfilled") {
                setReceivedApplications(Array.isArray(receivedResult.value.data?.applications)
                    ? receivedResult.value.data.applications : []);
            } else {
                setReceivedApplications([]);
                loadErrors.push("Applications received on your projects could not be loaded.");
                console.error("Load received applications:", receivedResult.reason?.response?.data || receivedResult.reason);
            }

            if (loadErrors.length) setError(loadErrors.join(" "));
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

    // PROVIDER SUBMITS A WORK LINK FOR CLIENT REVIEW
    const submitWork = async (event) => {
        event.preventDefault();
        if (!workTarget) return;
        setBusyId("work-submit");
        setError("");
        setNotice("");
        try {
            const endpoint = workTarget.type === "project"
                ? `/applications/${workTarget.id}/submit-work`
                : `/service-requests/${workTarget.id}/submit-work`;
            const response = await api.post(endpoint, {
                work_submission_url: workUrl.trim(),
                work_submission_note: workNote.trim()
            });
            setNotice(response.data.message);
            setWorkTarget(null);
            setWorkUrl("");
            setWorkNote("");
            await load();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to submit your work.");
        } finally {
            setBusyId(null);
        }
    };

    // CLIENT APPROVES WORK OR REQUESTS A REVISION
    const reviewSubmittedWork = async (action) => {
        if (!reviewWorkTarget) return;
        setBusyId("work-review");
        setError("");
        setNotice("");
        try {
            const endpoint = reviewWorkTarget.type === "project"
                ? `/applications/${reviewWorkTarget.id}/review-work`
                : `/service-requests/${reviewWorkTarget.id}/review-work`;
            const response = await api.post(endpoint, {
                action,
                feedback: revisionFeedback.trim()
            });
            setNotice(response.data.message);
            setReviewWorkTarget(null);
            setRevisionFeedback("");
            await load();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update the work review.");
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

    // Service requests are organized into the same two inboxes:
    // Received = requests where the signed-in user is the provider.
    // My applications = requests where the signed-in user is the client.
    const incomingServiceRequests = serviceRequests.filter(
        (item) => Number(item.provider_id) === Number(user?.id)
    );
    const outgoingServiceRequests = serviceRequests.filter(
        (item) => Number(item.client_id) === Number(user?.id)
    );

    const pending =
        receivedApplications.filter((item) => item.status === "pending").length +
        incomingServiceRequests.filter((item) => item.status === "pending").length;

    const accepted =
        receivedApplications.filter((item) => item.status === "accepted").length +
        incomingServiceRequests.filter((item) => ["accepted", "in_progress"].includes(item.status)).length;

    const total =
        receivedApplications.length + myApplications.length +
        incomingServiceRequests.length + outgoingServiceRequests.length;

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
                        <p className="py-8 text-center text-sm text-slate-400">Loading your activity...</p>
                    ) : tab === "Received" ? (
                        <div className="space-y-8">
                            <div>
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h2 className="text-lg font-bold">Project applications received</h2>
                                        <p className="mt-1 text-xs text-slate-400">Students who applied to projects you posted.</p>
                                    </div>
                                    <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs font-semibold text-[#20b6a9]">{receivedApplications.length}</span>
                                </div>
                                {receivedApplications.length ? (
                                    <div className="space-y-3">
                                        {receivedApplications.map((item) => (
                                            <article key={`project-app-${item.id}`} className="rounded-xl border border-white/10 p-4">
                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-semibold text-[#20b6a9]">Project application</p>
                                                        <h3 className="mt-1 font-semibold">{item.project_title || "Untitled project"}</h3>
                                                        <p className="mt-1 text-sm text-slate-400">Applicant: {item.applicant_name || "Student"}</p>
                                                        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{item.proposal || "No proposal included."}</p>
                                                        {item.proposed_rate !== null && item.proposed_rate !== undefined && <p className="mt-2 text-xs text-slate-400">Proposed rate: ₱{Number(item.proposed_rate).toLocaleString("en-PH")}</p>}
                                                    </div>
                                                    <StatusPill status={item.project_status === "completed" ? "completed" : item.status} />
                                                </div>
                                                {item.status === "pending" && <div className="mt-4 flex flex-wrap gap-2">
                                                    <button disabled={busyId === item.id} onClick={() => updateApplication(item.id, "accepted")} className="rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{busyId === item.id ? "Please wait..." : "Accept applicant"}</button>
                                                    <button disabled={busyId === item.id} onClick={() => updateApplication(item.id, "rejected")} className="rounded-lg border border-red-400/30 px-4 py-2 text-xs font-semibold text-red-400 disabled:opacity-50">Reject</button>
                                                </div>}
                                                {item.status === "accepted" && item.work_review_status === "submitted" && <div className="mt-4 rounded-xl border border-[#39c6a5]/25 bg-[#39c6a5]/[0.07] p-4">
                                                    <p className="text-sm font-semibold text-[#39c6a5]">Work submitted for your approval</p>
                                                    <a href={item.work_submission_url} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all text-sm text-[#39c6a5] underline">Open submitted work ↗</a>
                                                    {item.work_submission_note && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{item.work_submission_note}</p>}
                                                    <button type="button" onClick={() => { setReviewDecision("approve"); setRevisionFeedback(""); setReviewWorkTarget({ type: "project", id: item.id }); }} className="mt-3 rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white">Review submission</button>
                                                </div>}
                                                {item.work_review_status === "revision_requested" && <p className="mt-3 text-xs text-amber-400">You requested a revision. Waiting for the provider's updated submission.</p>}
                                                {item.status === "accepted" && item.project_status === "in_progress" && item.work_review_status !== "submitted" && <p className="mt-3 text-xs text-slate-400">Waiting for the provider to submit the completed work.</p>}
                                                {item.status === "accepted" && item.project_status === "completed" && <button type="button" onClick={() => setReviewTarget({ project_application_id: item.id })} className="mt-3 rounded-lg border border-amber-400/30 px-3 py-2 text-xs font-semibold text-amber-400">Leave a review</button>}
                                                <button type="button" onClick={() => setReportTarget({ userId: item.applicant_id, name: item.applicant_name })} className="mt-3 ml-2 inline-flex items-center gap-2 rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-400"><Flag size={13}/> Report applicant</button>
                                            </article>
                                        ))}
                                    </div>
                                ) : <CompactEmpty text="No one has applied to your posted projects yet." />}
                            </div>

                            <div className="border-t border-white/10 pt-7">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h2 className="text-lg font-bold">Service requests received</h2>
                                        <p className="mt-1 text-xs text-slate-400">Requests from clients who want to hire your services.</p>
                                    </div>
                                    <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs font-semibold text-[#20b6a9]">{incomingServiceRequests.length}</span>
                                </div>
                                {incomingServiceRequests.length ? <div className="space-y-3">{incomingServiceRequests.map((item) => (
                                    <ServiceRequestCard key={`received-service-${item.id}`} item={item} mode="received" userId={user?.id} busyId={busyId} updateServiceRequest={updateServiceRequest} setWorkTarget={setWorkTarget} setWorkUrl={setWorkUrl} setWorkNote={setWorkNote} setReviewWorkTarget={setReviewWorkTarget} setReviewDecision={setReviewDecision} setRevisionFeedback={setRevisionFeedback} setReviewTarget={setReviewTarget} setReportTarget={setReportTarget}/>
                                ))}</div> : <CompactEmpty text="No service requests have been sent to your services yet."/>}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div>
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h2 className="text-lg font-bold">Project applications sent</h2>
                                        <p className="mt-1 text-xs text-slate-400">Projects you applied to and their current progress.</p>
                                    </div>
                                    <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs font-semibold text-[#20b6a9]">{myApplications.length}</span>
                                </div>
                                {myApplications.length ? <div className="space-y-3">{myApplications.map((item) => (
                                    <article key={`my-project-${item.id}`} className="rounded-xl border border-white/10 p-4">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold text-[#20b6a9]">Your project application</p>
                                                <h3 className="mt-1 font-semibold">{item.project_title || "Untitled project"}</h3>
                                                <p className="mt-1 text-sm text-slate-400">Project owner: {item.owner_name || "Student"}</p>
                                                {item.project_description && <p className="mt-2 text-sm text-slate-300">{item.project_description}</p>}
                                                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{item.proposal || "No proposal included."}</p>
                                                {item.proposed_rate !== null && item.proposed_rate !== undefined && <p className="mt-2 text-xs text-slate-400">Your proposed rate: ₱{Number(item.proposed_rate).toLocaleString("en-PH")}</p>}
                                            </div>
                                            <StatusPill status={item.project_status === "completed" ? "completed" : item.status}/>
                                        </div>
                                        {item.status === "accepted" && item.project_status === "in_progress" && item.work_review_status === "submitted" && <div className="mt-4 rounded-xl border border-[#39c6a5]/25 bg-[#39c6a5]/[0.07] p-4"><p className="text-sm font-semibold text-[#39c6a5]">Your work is submitted</p><a href={item.work_submission_url} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all text-sm text-[#39c6a5] underline">Open your submission ↗</a><p className="mt-2 text-xs text-slate-400">Waiting for the project owner to review your work.</p></div>}
                                        {item.status === "accepted" && item.project_status === "in_progress" && item.work_review_status === "revision_requested" && <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] p-3"><p className="text-xs font-semibold text-amber-400">Revision requested by the client</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">{item.work_revision_feedback}</p><button type="button" onClick={() => { setWorkTarget({ type: "project", id: item.id, title: item.project_title }); setWorkUrl(item.work_submission_url || ""); setWorkNote(item.work_submission_note || ""); }} className="mt-3 rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white">Resubmit revised work</button></div>}
                                        {item.status === "accepted" && item.project_status === "in_progress" && !["submitted", "approved"].includes(item.work_review_status) && <button type="button" onClick={() => { setWorkTarget({ type: "project", id: item.id, title: item.project_title }); setWorkUrl(item.work_submission_url || ""); setWorkNote(item.work_submission_note || ""); }} className="mt-3 rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white">Submit completed work</button>}
                                        {item.status === "accepted" && item.project_status === "completed" && <p className="mt-3 text-xs text-emerald-400">The project owner approved your work. Project completed.</p>}
                                        <button type="button" onClick={() => setReportTarget({ userId: item.project_owner_id || null, name: item.owner_name })} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-400"><Flag size={13}/> Report project owner</button>
                                    </article>
                                ))}</div> : <CompactEmpty text="You have not applied to any projects yet."/>}
                            </div>

                            <div className="border-t border-white/10 pt-7">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h2 className="text-lg font-bold">Service requests you sent</h2>
                                        <p className="mt-1 text-xs text-slate-400">Requests you created when hiring another student's service.</p>
                                    </div>
                                    <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs font-semibold text-[#20b6a9]">{outgoingServiceRequests.length}</span>
                                </div>
                                {outgoingServiceRequests.length ? <div className="space-y-3">{outgoingServiceRequests.map((item) => (
                                    <ServiceRequestCard key={`sent-service-${item.id}`} item={item} mode="sent" userId={user?.id} busyId={busyId} updateServiceRequest={updateServiceRequest} setWorkTarget={setWorkTarget} setWorkUrl={setWorkUrl} setWorkNote={setWorkNote} setReviewWorkTarget={setReviewWorkTarget} setReviewDecision={setReviewDecision} setRevisionFeedback={setRevisionFeedback} setReviewTarget={setReviewTarget} setReportTarget={setReportTarget}/>
                                ))}</div> : <CompactEmpty text="You have not sent any service requests yet."/>}
                            </div>
                        </div>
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

            {/* PROVIDER WORK SUBMISSION MODAL */}
            {workTarget && (
                <div className="fixed inset-0 z-[170] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => busyId !== "work-submit" && setWorkTarget(null)}>
                    <form onSubmit={submitWork} role="dialog" aria-modal="true" className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${modalTheme.panel}`} onClick={(event) => event.stopPropagation()}>
                        <h2 className="text-lg font-bold">Submit completed work</h2>
                        <p className={`mt-2 text-sm ${modalTheme.muted}`}>Add a shareable link to your finished output. The client must review and approve it before the project or service is marked completed.</p>
                        <label className="mb-2 mt-5 block text-sm font-semibold">Work / project link <span className="text-red-400">*</span></label>
                        <input required type="url" value={workUrl} onChange={(event) => setWorkUrl(event.target.value)} placeholder="https://drive.google.com/..." className={`w-full rounded-xl border px-4 py-3 text-sm ${modalTheme.input}`} />
                        <label className="mb-2 mt-4 block text-sm font-semibold">Submission note (optional)</label>
                        <textarea rows={4} maxLength={5000} value={workNote} onChange={(event) => setWorkNote(event.target.value)} placeholder="Tell the client what you completed or how to access the files..." className={`w-full rounded-xl border px-4 py-3 text-sm ${modalTheme.input}`} />
                        <div className="mt-5 flex gap-3">
                            <button type="button" disabled={busyId === "work-submit"} onClick={() => setWorkTarget(null)} className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold ${modalTheme.cancel}`}>Cancel</button>
                            <button type="submit" disabled={busyId === "work-submit" || !/^https?:\/\//i.test(workUrl.trim())} className="flex-1 rounded-xl bg-[#20b6a9] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{busyId === "work-submit" ? "Submitting..." : "Submit for review"}</button>
                        </div>
                    </form>
                </div>
            )}

            {/* CLIENT REVIEW / REVISION MODAL */}
            {reviewWorkTarget && (
                <div className="fixed inset-0 z-[175] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => busyId !== "work-review" && setReviewWorkTarget(null)}>
                    <div role="dialog" aria-modal="true" className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${modalTheme.panel}`} onClick={(event) => event.stopPropagation()}>
                        <h2 className="text-lg font-bold">Review submitted work</h2>
                        <p className={`mt-2 text-sm ${modalTheme.muted}`}>Open the submitted link and check the output before choosing an action.</p>
                        <label className="mb-2 mt-5 block text-sm font-semibold">Decision</label>
                        <select value={reviewDecision} onChange={(event) => setReviewDecision(event.target.value)} className={`w-full rounded-xl border px-4 py-3 text-sm ${modalTheme.input}`}>
                            <option value="approve">Approve and mark completed</option>
                            <option value="request_revision">Request revision</option>
                        </select>
                        <label className="mb-2 mt-4 block text-sm font-semibold">Feedback {reviewDecision === "request_revision" ? "(required)" : "(optional)"}</label>
                        <textarea rows={4} maxLength={5000} value={revisionFeedback} onChange={(event) => setRevisionFeedback(event.target.value)} placeholder="Explain what needs to be corrected or improved..." className={`w-full rounded-xl border px-4 py-3 text-sm ${modalTheme.input}`} />
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            <button type="button" onClick={() => setReviewWorkTarget(null)} disabled={busyId === "work-review"} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${modalTheme.cancel}`}>Cancel</button>
                            <button type="button" disabled={busyId === "work-review" || (reviewDecision === "request_revision" && revisionFeedback.trim().length < 5)} onClick={() => reviewSubmittedWork(reviewDecision)} className="rounded-xl bg-[#20b6a9] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{busyId === "work-review" ? "Saving..." : "Confirm decision"}</button>
                        </div>
                    </div>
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

function StatusPill({ status }) {
    const value = String(status || "pending").replaceAll("_", " ");
    const completed = value === "completed" || value === "approved";
    const pending = value === "pending" || value === "submitted";
    const color = completed ? "text-emerald-400 bg-emerald-400/10" : pending ? "text-amber-400 bg-amber-400/10" : value === "rejected" ? "text-red-400 bg-red-400/10" : "text-[#20b6a9] bg-[#20b6a9]/10";
    return <span className={`h-fit rounded-full px-3 py-1 text-xs capitalize ${color}`}>{value}</span>;
}

function CompactEmpty({ text }) {
    return <div className="rounded-xl border border-dashed border-white/10 px-4 py-7 text-center text-sm text-slate-400">{text}</div>;
}

function ServiceRequestCard({ item, mode, userId, busyId, updateServiceRequest, setWorkTarget, setWorkUrl, setWorkNote, setReviewWorkTarget, setReviewDecision, setRevisionFeedback, setReviewTarget, setReportTarget }) {
    const isProvider = mode === "received";
    const counterpart = isProvider ? (item.client_name || "Student client") : (item.provider_name || "Service provider");
    const canSubmit = isProvider && item.status === "in_progress" && !["submitted", "approved"].includes(item.work_review_status);
    const canReview = !isProvider && item.status === "in_progress" && item.work_review_status === "submitted";
    return (
        <article className="rounded-xl border border-white/10 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-xs font-semibold text-[#20b6a9]"><Wrench size={14}/> Service request</p>
                    <h3 className="mt-1 font-semibold">{item.project_title || item.service_title || "Service request"}</h3>
                    <p className="mt-1 text-sm text-slate-400">{isProvider ? "Client" : "Provider"}: {counterpart}</p>
                    {item.service_title && <p className="mt-2 text-xs text-slate-400">Service: {item.service_title}</p>}
                    {item.project_description && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{item.project_description}</p>}
                    {item.purpose && <p className="mt-2 text-sm text-slate-300"><b>Purpose:</b> {item.purpose}</p>}
                    {item.required_features && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300"><b>Requirements:</b> {item.required_features}</p>}
                    {item.preferred_style && <p className="mt-2 text-sm text-slate-300"><b>Preferred style:</b> {item.preferred_style}</p>}
                    {item.additional_instructions && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300"><b>Additional instructions:</b> {item.additional_instructions}</p>}
                    {item.reference_link && <a href={item.reference_link} target="_blank" rel="noreferrer" className="mt-2 block break-all text-sm text-[#20b6a9] underline">Open reference link ↗</a>}
                    {item.expected_deadline && <p className="mt-2 text-xs text-slate-400">Deadline: {new Date(`${item.expected_deadline}T00:00:00`).toLocaleDateString("en-PH")}</p>}
                    {item.proposed_budget !== null && item.proposed_budget !== undefined && <p className="mt-2 text-xs text-slate-400">Budget: ₱{Number(item.proposed_budget).toLocaleString("en-PH")}</p>}
                </div>
                <StatusPill status={item.status === "completed" ? "completed" : item.work_review_status === "submitted" ? "submitted for review" : item.status}/>
            </div>

            {isProvider && item.status === "pending" && <div className="mt-4 flex flex-wrap gap-2">
                <button disabled={busyId === `service-${item.id}`} onClick={() => updateServiceRequest(item.id, "accepted")} className="rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">Accept request</button>
                <button disabled={busyId === `service-${item.id}`} onClick={() => updateServiceRequest(item.id, "rejected")} className="rounded-lg border border-red-400/30 px-4 py-2 text-xs font-semibold text-red-400 disabled:opacity-50">Decline</button>
            </div>}
            {isProvider && item.status === "accepted" && <button type="button" onClick={() => updateServiceRequest(item.id, "in_progress")} className="mt-4 rounded-lg border border-[#20b6a9]/40 px-4 py-2 text-xs font-semibold text-[#20b6a9]">Start work</button>}

            {item.work_submission_url && <div className="mt-4 rounded-xl border border-[#39c6a5]/25 bg-[#39c6a5]/[0.07] p-4">
                <p className="text-sm font-semibold text-[#39c6a5]">{item.work_review_status === "approved" ? "Approved work" : "Submitted work"}</p>
                <a href={item.work_submission_url} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all text-sm text-[#39c6a5] underline">Open submitted work ↗</a>
                {item.work_submission_note && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{item.work_submission_note}</p>}
                {canReview && <button type="button" onClick={() => { setReviewDecision("approve"); setRevisionFeedback(""); setReviewWorkTarget({ type: "service", id: item.id }); }} className="mt-3 rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white">Review submitted work</button>}
            </div>}
            {isProvider && item.work_review_status === "submitted" && <p className="mt-3 text-xs text-[#39c6a5]">Submitted. Waiting for the client to review your work.</p>}
            {isProvider && item.work_review_status === "revision_requested" && <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] p-3"><p className="text-xs font-semibold text-amber-400">Client requested a revision</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">{item.work_revision_feedback}</p></div>}
            {canSubmit && <button type="button" onClick={() => { setWorkTarget({ type: "service", id: item.id, title: item.project_title || item.service_title }); setWorkUrl(item.work_submission_url || ""); setWorkNote(item.work_submission_note || ""); }} className="mt-4 rounded-lg bg-[#20b6a9] px-4 py-2 text-xs font-bold text-white">{item.work_review_status === "revision_requested" ? "Resubmit revised work" : "Submit completed work"}</button>}
            {!isProvider && item.status === "completed" && <button type="button" onClick={() => setReviewTarget({ service_request_id: item.id })} className="mt-4 rounded-lg border border-amber-400/30 px-3 py-2 text-xs font-semibold text-amber-400">Leave a review</button>}
            <button type="button" onClick={() => setReportTarget({ userId: isProvider ? item.client_id : item.provider_id, name: counterpart })} className="mt-3 ml-2 inline-flex items-center gap-2 rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-400"><Flag size={13}/> Report {isProvider ? "client" : "provider"}</button>
        </article>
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
