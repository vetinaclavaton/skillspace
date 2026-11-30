
import { useState } from "react";
import {
    NavLink,
    useNavigate,
    useLocation
} from "react-router-dom";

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
    LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Explore", path: "/explore", icon: Compass },
    { label: "Projects", path: "/projects", icon: BriefcaseBusiness },
    { label: "My Services", path: "/services", icon: Layers3 },
    { label: "My Portfolio", path: "/profile?tab=portfolio", icon: FolderOpen },
    { label: "My Requests", path: "/requests", icon: Inbox },
    { label: "My Profile", path: "/profile", icon: UserRound },
    { label: "Settings", path: "/settings", icon: Settings }
];

export default function DashboardLayout({ children }) {
    const [light, setLight] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();

    const displayName =
        user?.full_name ||
        user?.fullName ||
        user?.name ||
        user?.email?.split("@")[0] ||
        "New member";

    const firstName = displayName.split(" ")[0];

    const theme = light
        ? {
            page: "bg-[#f3f6f7] text-[#172124]",
            sidebar: "bg-white border-slate-200",
            panel: "bg-white border-slate-200",
            muted: "text-slate-500",
            nav: "text-slate-600 hover:bg-[#20b6a9]/10 hover:text-[#159b90]"
        }
        : {
            page: "bg-[#0d1517] text-white",
            sidebar: "bg-[#101a1d] border-white/10",
            panel: "bg-[#172326] border-white/10",
            muted: "text-slate-400",
            nav: "text-slate-300 hover:bg-white/[0.07] hover:text-[#20b6a9]"
        };

    const isItemActive = (label) => {
        if (label === "My Portfolio") {
            return location.pathname === "/profile" &&
                new URLSearchParams(location.search).get("tab") === "portfolio";
        }

        if (label === "My Profile") {
            return location.pathname === "/profile" &&
                new URLSearchParams(location.search).get("tab") !== "portfolio";
        }

        return location.pathname === navigation.find(
            (item) => item.label === label
        )?.path;
    };

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const renderNavigation = (mobile = false) => (
        <nav className="space-y-2">
            {navigation.map(({ label, path, icon: Icon }) => {
                const active = isItemActive(label);

                return (
                    <NavLink
                        key={label}
                        to={path}
                        onClick={() => mobile && setMenuOpen(false)}
                        className={`group flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-200 ${
                            active
                                ? "border-[#20b6a9]/40 bg-[#20b6a9]/15 text-[#20b6a9] shadow-sm"
                                : `border-transparent ${theme.nav}`
                        }`}
                    >
                        <Icon
                            size={19}
                            className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                        />
                        <span>{label}</span>

                        {label === "My Requests" && (
                            <span className="ml-auto rounded-md bg-[#20b6a9]/15 px-2 py-0.5 text-xs text-[#20b6a9]">
                                0
                            </span>
                        )}
                    </NavLink>
                );
            })}
        </nav>
    );

    return (
        <div className={`min-h-screen ${theme.page} transition-colors duration-300`}>

            {/* DESKTOP SIDEBAR */}
            <aside className={`fixed inset-y-0 left-0 z-40 hidden w-[245px] flex-col border-r p-5 lg:flex ${theme.sidebar}`}>
                <button
                    onClick={() => navigate("/")}
                    className="mb-12 text-left text-2xl font-extrabold"
                >
                    <span className="text-[#20b6a9]">‹</span>
                    SkillSpace
                    <span className="text-[#20b6a9]"> ›</span>
                </button>

                <div className="flex-1">
                    {renderNavigation()}
                </div>

                <div className={`mt-8 flex items-center gap-3 rounded-xl border p-3 ${theme.panel}`}>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#20b6a9]/15 text-[#20b6a9]">
                        <UserRound size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                            {displayName}
                        </p>
                        <p className={`text-xs ${theme.muted}`}>
                            Personal account
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        title="Log out"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                        <LogOut size={17} />
                    </button>
                </div>
            </aside>

            {/* MOBILE SIDEBAR */}
            {menuOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/60 lg:hidden"
                    onClick={() => setMenuOpen(false)}
                >
                    <aside
                        className={`h-full w-[280px] border-r p-5 ${theme.sidebar}`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-10 flex items-center justify-between">
                            <span className="text-xl font-extrabold">
                                SkillSpace
                            </span>
                            <button onClick={() => setMenuOpen(false)}>
                                <X />
                            </button>
                        </div>

                        {renderNavigation(true)}
                    </aside>
                </div>
            )}

            {/* MAIN CONTENT */}
            <div className="lg:pl-[245px]">
                <header className={`sticky top-0 z-30 flex h-[70px] items-center justify-between border-b px-5 backdrop-blur-xl sm:px-8 ${theme.sidebar}`}>
                    <button
                        className="lg:hidden"
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open navigation"
                    >
                        <Menu />
                    </button>

                    <p className="hidden text-sm font-semibold sm:block">
                        SkillSpace <span className={theme.muted}>/ Workspace</span>
                    </p>

                    <div className="ml-auto flex items-center gap-3">
                        <button
                            onClick={() => setLight(!light)}
                            className={`flex h-10 w-10 items-center justify-center rounded-full border transition hover:border-[#20b6a9] ${theme.panel}`}
                            aria-label="Toggle light and dark mode"
                        >
                            {light ? <Moon size={19} /> : <Sun size={19} />}
                        </button>

                        <button
                            onClick={() => navigate("/")}
                            className={`flex items-center gap-2 text-sm transition hover:text-[#20b6a9] ${theme.muted}`}
                        >
                            <LogOut size={17} />
                            Home
                        </button>
                    </div>
                </header>

                <main className="min-h-[calc(100vh-70px)] p-5 sm:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
