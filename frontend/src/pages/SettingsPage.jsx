
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/DashboardLayout";
import { UserRound, Mail, ShieldCheck, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SettingsPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const fullName =
        user?.full_name ||
        user?.fullName ||
        user?.name ||
        "SkillSpace Member";

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-[1100px]">
                <div className="mb-8">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#20b6a9]">
                        Account preferences
                    </p>
                    <h1 className="text-3xl font-bold sm:text-4xl">
                        Settings
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Manage your SkillSpace account information.
                    </p>
                </div>

                <section className="mb-6 rounded-2xl border border-white/10 bg-white/[0.055] p-6">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-xl bg-[#20b6a9]/10 p-3 text-[#20b6a9]">
                            <UserRound size={22} />
                        </div>
                        <div>
                            <h2 className="font-semibold">Account information</h2>
                            <p className="text-xs text-slate-400">
                                Your registered account details.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-xl border border-white/10 p-4">
                            <p className="mb-2 text-xs text-slate-400">Full name</p>
                            <p className="text-sm font-semibold">{fullName}</p>
                        </div>

                        <div className="rounded-xl border border-white/10 p-4">
                            <p className="mb-2 flex items-center gap-2 text-xs text-slate-400">
                                <Mail size={14} /> Email address
                            </p>
                            <p className="break-all text-sm font-semibold">
                                {user?.email || "No email available"}
                            </p>
                        </div>

                        <div className="rounded-xl border border-white/10 p-4">
                            <p className="mb-2 flex items-center gap-2 text-xs text-slate-400">
                                <ShieldCheck size={14} /> Account role
                            </p>
                            <p className="text-sm font-semibold capitalize">
                                {user?.role || "User"}
                            </p>
                        </div>
                    </div>
                </section>

                <section className="rounded-2xl border border-red-400/20 bg-red-500/[0.04] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="font-semibold text-red-400">
                                Sign out
                            </h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Sign out of your current SkillSpace account on this browser.
                            </p>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 rounded-xl border border-red-400/30 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                        >
                            <LogOut size={17} />
                            Log out
                        </button>
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
}
