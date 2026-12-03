import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/DashboardLayout";
import {
    UserRound,
    Mail,
    ShieldCheck,
    LogOut,
    AlertCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SettingsPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const [light, setLight] = useState(
        () =>
            document.documentElement.dataset.workspaceTheme === "light" ||
            document.body.dataset.workspaceTheme === "light" ||
            localStorage.getItem("skillspace-theme") === "light"
    );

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
            window.removeEventListener("skillspace-theme-change", syncTheme);
        };
    }, []);

    const fullName =
        user?.full_name ||
        user?.fullName ||
        user?.name ||
        "SkillSpace Member";

    const theme = light
        ? {
            page: "text-[#172033]",
            description: "text-[#64748b]",
            card: "border-[#dce3ed] bg-white",
            cardText: "text-[#172033]",
            cardMuted: "text-[#64748b]",
            modal: "border-[#dce3ed] bg-white text-[#172033]",
            modalDescription: "text-[#64748b]",
            cancelButton: "border-[#dce3ed] text-[#475569] hover:bg-[#f1f5f9]"
        }
        : {
            page: "text-white",
            description: "text-slate-400",
            card: "border-white/10 bg-white/[0.055]",
            cardText: "text-white",
            cardMuted: "text-slate-400",
            modal: "border-white/10 bg-[#172326] text-white",
            modalDescription: "text-slate-400",
            cancelButton: "border-white/15 text-slate-200 hover:bg-white/5"
        };

    const handleLogout = () => {
        setShowLogoutConfirm(false);
        logout();
        navigate("/", { replace: true });
    };

    return (
        <DashboardLayout>
            <div className={`mx-auto max-w-[1100px] ${theme.page}`}>

                <div className="mb-8">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#20b6a9]">
                        Account preferences
                    </p>

                    <h1 className="text-3xl font-bold sm:text-4xl">
                        Settings
                    </h1>

                    <p className={`mt-2 text-sm ${theme.description}`}>
                        Manage your SkillSpace account information.
                    </p>
                </div>

                <section className={`mb-6 rounded-2xl border p-6 ${theme.card}`}>
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-xl bg-[#20b6a9]/10 p-3 text-[#20b6a9]">
                            <UserRound size={22} />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                Account information
                            </h2>

                            <p className={`text-xs ${theme.cardMuted}`}>
                                Your registered account details.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className={`rounded-xl border p-4 ${light ? "border-[#dce3ed]" : "border-white/10"}`}>
                            <p className={`mb-2 text-xs ${theme.cardMuted}`}>
                                Full name
                            </p>

                            <p className={`text-sm font-semibold ${theme.cardText}`}>
                                {fullName}
                            </p>
                        </div>

                        <div className={`rounded-xl border p-4 ${light ? "border-[#dce3ed]" : "border-white/10"}`}>
                            <p className={`mb-2 flex items-center gap-2 text-xs ${theme.cardMuted}`}>
                                <Mail size={14} />
                                Email address
                            </p>

                            <p className={`break-all text-sm font-semibold ${theme.cardText}`}>
                                {user?.email || "No email available"}
                            </p>
                        </div>

                        <div className={`rounded-xl border p-4 ${light ? "border-[#dce3ed]" : "border-white/10"}`}>
                            <p className={`mb-2 flex items-center gap-2 text-xs ${theme.cardMuted}`}>
                                <ShieldCheck size={14} />
                                Account role
                            </p>

                            <p className={`text-sm font-semibold capitalize ${theme.cardText}`}>
                                {user?.role || "User"}
                            </p>
                        </div>
                    </div>
                </section>

                <section className={`rounded-2xl border p-6 ${light ? "border-red-200 bg-red-50/60" : "border-red-400/20 bg-red-500/[0.04]"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="font-semibold text-red-400">
                                Sign out
                            </h2>

                            <p className={`mt-1 text-sm ${theme.description}`}>
                                Sign out of your current SkillSpace account on this browser.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowLogoutConfirm(true)}
                            className="flex items-center gap-2 rounded-xl border border-red-400/30 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                        >
                            <LogOut size={17} />
                            Log out
                        </button>
                    </div>
                </section>
            </div>

            {showLogoutConfirm && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => setShowLogoutConfirm(false)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="settings-logout-title"
                        className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl ${theme.modal}`}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                            <AlertCircle size={25} />
                        </div>

                        <h2
                            id="settings-logout-title"
                            className="text-lg font-bold"
                        >
                            Log out of SkillSpace?
                        </h2>

                        <p className={`mt-2 text-sm ${theme.modalDescription}`}>
                            Are you sure you want to end your session?
                        </p>

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowLogoutConfirm(false)}
                                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${theme.cancelButton}`}
                            >
                                Stay
                            </button>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex-1 rounded-xl bg-[#20b6a9] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
                            >
                                Yes, log out
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </DashboardLayout>
    );
}