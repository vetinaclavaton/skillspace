
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Compass,
    BriefcaseBusiness,
    Layers3,
    FolderOpen,
    Inbox,
    UserRound,
    Settings,
    Sun,
    Moon,
    Menu,
    X,
    LogOut,
    AlertCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navigation = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Explore", path: "/explore", icon: Compass },
    { label: "Projects", path: "/projects", icon: BriefcaseBusiness },
    { label: "My Services", path: "/services", icon: Layers3 },
    { label: "My Portfolio", path: "/profile#portfolio", icon: FolderOpen },
    { label: "My Requests", path: "/requests", icon: Inbox },
    { label: "Settings", path: "/settings", icon: Settings }
];

export default function DashboardLayout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();

    const [light, setLight] = useState(
        () => localStorage.getItem("skillspace-theme") === "light"
    );
    const [menuOpen, setMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    useEffect(() => {
        localStorage.setItem("skillspace-theme", light ? "light" : "dark");
    }, [light]);

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname, location.hash]);

    const fullName =
        user?.full_name ||
        user?.fullName ||
        user?.name ||
        user?.email?.split("@")[0] ||
        "Your account";

    const email = user?.email || "SkillSpace member";

    const initials = fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");

    const theme = light
        ? {
            page: "bg-[#f3f6fa] text-[#172033]",
            sidebar: "bg-white border-[#dce3ed]",
            header: "bg-white/95 border-[#dce3ed]",
            panel: "bg-white border-[#dce3ed] shadow-sm",
            muted: "text-[#718096]",
            nav: "text-[#475569] hover:bg-[#eef2f8] hover:text-[#172033]",
            account: "bg-[#f8fafc] border-[#dce3ed] hover:bg-[#eef2f8]"
        }
        : {
            page: "bg-[#0d1517] text-[#f4f6f7]",
            sidebar: "bg-[#101a1d] border-white/10",
            header: "bg-[#101a1d]/95 border-white/10",
            panel: "bg-[#172326] border-white/10",
            muted: "text-slate-400",
            nav: "text-slate-300 hover:bg-white/[0.07] hover:text-white",
            account: "bg-[#172326] border-white/10 hover:bg-white/[0.08]"
        };

    const confirmLogout = () => {
        setShowLogoutConfirm(false);
        logout();
        navigate("/login", { replace: true });
    };

    const isActive = (path, active) => {
        if (path === "/profile#portfolio") {
            return location.pathname === "/profile" &&
                location.hash === "#portfolio";
        }
        return active;
    };

    const NavigationLinks = ({ mobile = false }) => (
        <nav className="space-y-2">
            {navigation.map(({ label, path, icon: Icon }) => (
                <NavLink
                    key={label}
                    to={path}
                    end
                    onClick={() => mobile && setMenuOpen(false)}
                    className={({ isActive: active }) => `
                        flex items-center gap-3 rounded-xl border px-4 py-3
                        text-sm font-medium transition-colors duration-200
                        ${
                            isActive(path, active)
                                ? light
                                    ? "border-[#20b6a9]/40 bg-[#20b6a9]/10 text-[#159b90]"
                                    : "border-[#20b6a9]/40 bg-[#20b6a9]/15 text-[#20b6a9]"
                                : `border-transparent ${theme.nav}`
                        }
                    `}
                >
                    <Icon size={19} />
                    <span>{label}</span>
                </NavLink>
            ))}
        </nav>
    );

    const AccountButton = ({ mobile = false }) => (
        <button
            type="button"
            onClick={() => {
                navigate("/profile");
                if (mobile) setMenuOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${theme.account}`}
        >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#20b6a9]/15 text-sm font-bold text-[#20b6a9]">
                {initials || <UserRound size={20} />}
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{fullName}</p>
                <p className={`truncate text-xs ${theme.muted}`}>{email}</p>
            </div>
        </button>
    );

    const LogoutButton = ({ mobile = false }) => (
        <button
            type="button"
            onClick={() => {
                setShowLogoutConfirm(true);
                if (mobile) setMenuOpen(false);
            }}
            className={`mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${theme.nav}`}
        >
            <LogOut size={18} />
            Log out
        </button>
    );

    return (
        <div
            data-workspace-theme={light ? "light" : "dark"}
            className={`min-h-screen transition-colors duration-300 ${theme.page}`}
        >
            {/* DESKTOP SIDEBAR */}
            <aside className={`fixed inset-y-0 left-0 z-40 hidden w-[245px] flex-col border-r p-5 lg:flex ${theme.sidebar}`}>
                
                <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className="mb-12 text-left text-2xl font-extrabold tracking-tight"
                >
                    SkillSpace<span className="text-[#20b6a9]">.</span>
                </button>

                <div className="flex-1">
                    <NavigationLinks />
                </div>

                <div className="mt-8">
                    <AccountButton />
                    <LogoutButton />
                </div>
            </aside>

            {/* MOBILE MENU */}
            {menuOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/60 lg:hidden"
                    onClick={() => setMenuOpen(false)}
                >
                    <aside
                        className={`flex h-full w-[280px] flex-col border-r p-5 ${theme.sidebar}`}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-10 flex items-center justify-between">
                            <button
                                type="button"
                                onClick={() => {
                                    navigate("/dashboard");
                                    setMenuOpen(false);
                                }}
                                className="text-xl font-extrabold tracking-tight"
                            >
                                SkillSpace<span className="text-[#20b6a9]">.</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMenuOpen(false)}
                                aria-label="Close menu"
                                className={theme.muted}
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="flex-1">
                            <NavigationLinks mobile />
                        </div>

                        <div className="mt-6">
                            <AccountButton mobile />
                            <LogoutButton mobile />
                        </div>
                    </aside>
                </div>
            )}

            {/* MAIN CONTENT */}
            <div className="lg:pl-[245px]">
                <header className={`sticky top-0 z-30 flex h-[70px] items-center justify-between border-b px-5 backdrop-blur-xl sm:px-8 ${theme.header}`}>
                    <button
                        type="button"
                        className="lg:hidden"
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open navigation"
                    >
                        <Menu size={23} />
                    </button>

                    <p className="hidden text-sm font-semibold sm:block">
                        SkillSpace
                        <span className={`font-normal ${theme.muted}`}>
                            {" "}/ Workspace
                        </span>
                    </p>

                    <div className="ml-auto flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setLight((previous) => !previous)}
                            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${theme.panel}`}
                            aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
                            title={light ? "Dark mode" : "Light mode"}
                        >
                            {light ? <Moon size={19} /> : <Sun size={19} />}
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowLogoutConfirm(true)}
                            className={`hidden items-center gap-2 text-sm transition-colors hover:text-[#20b6a9] sm:flex ${theme.muted}`}
                        >
                            <LogOut size={17} />
                            Log out
                        </button>
                    </div>
                </header>

                <main className="min-h-[calc(100vh-70px)] p-5 sm:p-8">
                    {children}
                </main>
            </div>

            {/* LOGOUT CONFIRMATION */}
            {showLogoutConfirm && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => setShowLogoutConfirm(false)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="logout-title"
                        className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl ${theme.panel}`}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#20b6a9]/10 text-[#20b6a9]">
                            <AlertCircle size={25} />
                        </div>

                        <h2 id="logout-title" className="text-lg font-bold">
                            Log out of SkillSpace?
                        </h2>
                        <p className={`mt-2 text-sm ${theme.muted}`}>
                            Are you sure you want to end your session?
                        </p>

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowLogoutConfirm(false)}
                                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition hover:bg-slate-100 dark:hover:bg-white/5 ${light ? "border-slate-300 text-slate-700" : "border-white/15 text-slate-200"}`}
                            >
                                Stay
                            </button>
                            <button
                                type="button"
                                onClick={confirmLogout}
                                className="flex-1 rounded-xl bg-[#20b6a9] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
                            >
                                Yes, log out
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
