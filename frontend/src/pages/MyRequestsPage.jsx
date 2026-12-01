
import { Inbox, Search, Clock3, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

export default function MyRequestsPage() {
    return (
        <DashboardLayout>
            <div className="mx-auto max-w-[1500px]">
                <div className="mb-8">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#20b6a9]">
                        Your workspace
                    </p>
                    <h1 className="text-3xl font-bold sm:text-4xl">
                        My requests
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Keep track of the services you've requested and the work coming your way.
                    </p>
                </div>

                <div className="mb-6 grid gap-4 sm:grid-cols-3">
                    {[
                        { label: "Pending", value: "0", icon: Clock3 },
                        { label: "Accepted", value: "0", icon: CheckCircle2 },
                        { label: "Total requests", value: "0", icon: Inbox }
                    ].map(({ label, value, icon: Icon }) => (
                        <div
                            key={label}
                            className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 transition hover:-translate-y-1 hover:border-[#20b6a9]/40"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-400">{label}</p>
                                <Icon size={20} className="text-[#20b6a9]" />
                            </div>
                            <p className="mt-4 text-3xl font-bold">{value}</p>
                        </div>
                    ))}
                </div>

                <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-8 text-center sm:p-12">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#20b6a9]/10 text-[#20b6a9]">
                        <Inbox size={30} />
                    </div>

                    <h2 className="text-xl font-bold">No requests yet</h2>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">
                        When you request a service or someone sends you a request,
                        you'll be able to track its status here.
                    </p>

                    <Link
                        to="/explore"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#20b6a9] px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#159b90]"
                    >
                        <Search size={17} />
                        Explore services
                    </Link>
                </section>
            </div>
        </DashboardLayout>
    );
}
