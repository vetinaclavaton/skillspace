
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

import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const stats = [
    { label: "Active services", value: "0", note: "No services yet", icon: Layers3 },
    { label: "Service requests", value: "0", note: "No requests yet", icon: Inbox },
    { label: "Active projects", value: "0", note: "No active projects", icon: BriefcaseBusiness },
    { label: "Completed projects", value: "0", note: "Your progress starts here", icon: CircleCheck }
];

function Panel({ title, action, children }) {
    return (
        <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 transition duration-200 hover:border-[#20b6a9]/30 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="font-semibold">{title}</h2>
                {action && (
                    <a
                        href={action.href}
                        className="text-xs font-semibold text-[#20b6a9] transition hover:text-[#65d8ce]"
                    >
                        {action.label} →
                    </a>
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

export default function DashboardPage() {
    const { user } = useAuth();

    const fullName =
        user?.full_name ||
        user?.fullName ||
        user?.name ||
        user?.email?.split("@")[0] ||
        "there";

    const firstName = fullName.trim().split(/\s+/)[0];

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
                        <a
                            href="/explore"
                            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold transition hover:border-[#20b6a9] hover:bg-[#20b6a9]/10"
                        >
                            <Inbox size={17} />
                            Find Services
                        </a>

                        <a
                            href="/services"
                            className="flex items-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#159b90]"
                        >
                            + Offer Services
                        </a>
                    </div>
                </div>

                <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map(({ label, value, note, icon: Icon }) => (
                        <div
                            key={label}
                            className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 transition duration-200 hover:-translate-y-1 hover:border-[#20b6a9]/40"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-300">{label}</p>
                                <Icon size={20} className="text-[#20b6a9]" />
                            </div>
                            <p className="mt-4 text-4xl font-bold text-[#20b6a9]">
                                {value}
                            </p>
                            <p className="mt-2 text-xs text-slate-400">{note}</p>
                        </div>
                    ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
                    <Panel
                        title="Your requests"
                        action={{ label: "Explore services", href: "/explore" }}
                    >
                        <Empty
                            icon={Inbox}
                            text="Your requests will appear here."
                        />
                    </Panel>

                    <Panel
                        title="Projects in motion"
                        action={{ label: "View projects", href: "/projects" }}
                    >
                        <Empty
                            icon={BriefcaseBusiness}
                            text="Your active projects will appear here."
                        />
                    </Panel>

                    <Panel
                        title="My active services"
                        action={{ label: "Manage services", href: "/services" }}
                    >
                        <div className="space-y-4">
                            {[
                                { name: "Design & Creative", icon: PenTool },
                                { name: "Web Development", icon: Layout },
                                { name: "Presentations", icon: Presentation }
                            ].map(({ name, icon: Icon }) => (
                                <div
                                    key={name}
                                    className="flex items-center gap-3 rounded-xl border border-white/10 p-3 transition hover:border-[#20b6a9]/40"
                                >
                                    <div className="rounded-xl bg-[#20b6a9]/10 p-3 text-[#20b6a9]">
                                        <Icon size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold">{name}</p>
                                        <p className="text-xs text-slate-400">
                                            Add your first service
                                        </p>
                                    </div>
                                    <span className="text-xs text-slate-500">Empty</span>
                                </div>
                            ))}
                        </div>
                    </Panel>

                    <Panel title="Recent activity">
                        <Empty
                            icon={Clock3}
                            text="Your recent activity will appear here."
                        />
                    </Panel>
                </div>
            </div>
        </DashboardLayout>
    );
}
