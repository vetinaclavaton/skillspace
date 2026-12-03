import { useEffect, useState } from "react";
import {
    Layers3,
    Inbox,
    BriefcaseBusiness,
    CircleCheck,
    Clock3,
    PenTool,
    Layout,
    Presentation
} from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Panel({ title, action, children }) {
    return (
        <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 transition duration-200 hover:border-[#20b6a9]/30 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="font-semibold">{title}</h2>

                {action && (
                    <Link
                        to={action.href}
                        className="text-xs font-semibold text-[#20b6a9] transition hover:text-[#65d8ce] hover:underline"
                    >
                        {action.label} →
                    </Link>
                )}
            </div>

            {children}
        </section>
    );
}

function Empty({ icon: Icon, text }) {
    return (
        <div className="flex min-h-[145px] flex-col items-center justify-center text-center">
            <div className="mb-3 rounded-2xl bg-[#20b6a9]/10 p-3 text-[#20b6a9]">
                <Icon size={23} />
            </div>

            <p className="text-sm text-slate-400">{text}</p>
        </div>
    );
}

const peso = (value) =>
    new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP"
    }).format(Number(value || 0));

export default function DashboardPage() {
    const { user } = useAuth();

    const [services, setServices] = useState([]);
    const [projects, setProjects] = useState([]);
    const [requests, setRequests] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get("/services"),
            api.get("/projects"),
            api.get("/service-requests"),
            api.get("/applications/mine")
        ])
            .then(([s, p, r, a]) => {
                setServices(s.data.services || []);
                setProjects(p.data.projects || []);
                setRequests(r.data.requests || []);
                setApplications(a.data.applications || []);
            })
            .catch((error) => {
                console.error("Dashboard data load failed", error);
            })
            .finally(() => setLoading(false));
    }, []);

    const fullName =
        user?.full_name ||
        user?.fullName ||
        user?.name ||
        user?.email?.split("@")[0] ||
        "there";

    const firstName = fullName.trim().split(/\s+/)[0];

    const activeServices = services.filter(
        (item) => item.status === "active"
    );

    const activeProjects = projects.filter(
        (item) => item.status === "in_progress"
    );

    const completedProjects = projects.filter(
        (item) => item.status === "completed"
    );

    const stats = [
        {
            label: "Active services",
            value: activeServices.length,
            note: activeServices.length
                ? "Published and available"
                : "No services yet",
            icon: Layers3
        },
        {
            label: "Service requests",
            value: requests.length,
            note: "Requests received or sent",
            icon: Inbox
        },
        {
            label: "Active projects",
            value: activeProjects.length,
            note: "Projects in progress",
            icon: BriefcaseBusiness
        },
        {
            label: "Completed projects",
            value: completedProjects.length,
            note: "Your progress starts here",
            icon: CircleCheck
        }
    ];

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-[1500px]">

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#20b6a9]">
                            Your workspace
                        </p>

                        <h1 className="text-3xl font-bold sm:text-4xl">
                            Welcome, {firstName}!
                        </h1>

                        <p className="mt-2 text-sm text-slate-400">
                            Your skills. Your next opportunity.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            to="/explore"
                            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold transition hover:border-[#20b6a9] hover:bg-[#20b6a9]/10 hover:text-[#20b6a9]"
                        >
                            <Inbox size={17} />
                            Find Services
                        </Link>

                        <Link
                            to="/services"
                            className="flex items-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#159b90]"
                        >
                            + Offer Services
                        </Link>
                    </div>
                </div>

                <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map(({ label, value, note, icon: Icon }) => (
                        <div
                            key={label}
                            className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 transition duration-200 hover:-translate-y-1 hover:border-[#20b6a9]/40"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-300">
                                    {label}
                                </p>

                                <Icon
                                    size={20}
                                    className="text-[#20b6a9]"
                                />
                            </div>

                            <p className="mt-4 text-4xl font-bold text-[#20b6a9]">
                                {loading ? "…" : value}
                            </p>

                            <p className="mt-2 text-xs text-slate-400">
                                {note}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">

                    <Panel
                        title="Your requests"
                        action={{
                            label: "View requests",
                            href: "/requests"
                        }}
                    >
                        {requests.length ? (
                            <div className="space-y-3">
                                {requests.slice(0, 3).map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 p-3"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold">
                                                {item.service_title}
                                            </p>

                                            <p className="text-xs text-slate-400">
                                                {item.client_name ||
                                                    item.provider_name ||
                                                    "SkillSpace member"}
                                            </p>
                                        </div>

                                        <span className="rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs capitalize text-[#20b6a9]">
                                            {item.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Empty
                                icon={Inbox}
                                text="Your service requests will appear here."
                            />
                        )}
                    </Panel>

                    <Panel
                        title="Projects in motion"
                        action={{
                            label: "View projects",
                            href: "/projects"
                        }}
                    >
                        {activeProjects.length ? (
                            <div className="space-y-3">
                                {activeProjects.slice(0, 3).map((item) => (
                                    <div
                                        key={item.id}
                                        className="rounded-xl border border-white/10 p-3"
                                    >
                                        <p className="text-sm font-semibold">
                                            {item.title}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            {peso(item.budget)} · In progress
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Empty
                                icon={BriefcaseBusiness}
                                text="Your active projects will appear here."
                            />
                        )}
                    </Panel>

                    <Panel
                        title="My active services"
                        action={{
                            label: "Manage services",
                            href: "/services"
                        }}
                    >
                        {activeServices.length ? (
                            <div className="space-y-3">
                                {activeServices.slice(0, 4).map((item, index) => {
                                    const Icon = [
                                        PenTool,
                                        Layout,
                                        Presentation
                                    ][index % 3];

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex items-center gap-3 rounded-xl border border-white/10 p-3 transition hover:border-[#20b6a9]/40 hover:bg-white/[0.03]"
                                        >
                                            {item.image_url ? (
                                                <img
                                                    src={
                                                        item.image_url.startsWith("http")
                                                            ? item.image_url
                                                            : `http://localhost:5000${item.image_url}`
                                                    }
                                                    alt=""
                                                    className="h-11 w-11 rounded-lg object-cover"
                                                />
                                            ) : (
                                                <div className="rounded-xl bg-[#20b6a9]/10 p-3 text-[#20b6a9]">
                                                    <Icon size={20} />
                                                </div>
                                            )}

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold">
                                                    {item.title}
                                                </p>

                                                <p className="text-xs text-slate-400">
                                                    {item.category || "Student service"}
                                                </p>
                                            </div>

                                            <span className="text-xs font-semibold text-[#20b6a9]">
                                                {peso(item.service_rate)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <Empty
                                icon={Layers3}
                                text="Publish a service to make it visible in Explore."
                            />
                        )}
                    </Panel>

                    <Panel
                        title="Recent activity"
                        action={{
                            label: "Open requests",
                            href: "/requests"
                        }}
                    >
                        {applications.length ? (
                            <div className="space-y-3">
                                {applications.slice(0, 3).map((item) => (
                                    <div
                                        key={item.id}
                                        className="rounded-xl border border-white/10 p-3"
                                    >
                                        <p className="text-sm font-semibold">
                                            Applied: {item.project_title}
                                        </p>

                                        <p className="mt-1 text-xs capitalize text-slate-400">
                                            Status: {item.status}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Empty
                                icon={Clock3}
                                text="Your recent applications and updates will appear here."
                            />
                        )}
                    </Panel>
                </div>

                {/* DASHBOARD CTA */}
                <section className="mt-7 rounded-2xl border border-[#20b6a9]/20 bg-[#20b6a9]/[0.06] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="font-semibold">
                                Ready for your next opportunity?
                            </h2>

                            <p className="mt-2 text-sm text-slate-400">
                                Share your skills or discover student talent.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Link
                                to="/explore"
                                className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold transition hover:border-[#20b6a9] hover:text-[#20b6a9]"
                            >
                                Browse projects
                            </Link>

                            <Link
                                to="/projects?create=1"
                                className="rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
                            >
                                Post a project
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
}