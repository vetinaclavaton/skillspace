import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    Compass,
    BriefcaseBusiness,
    Layers3,
    FolderOpen,
    Inbox,
    Settings,
    UserRound,
    LogOut,
    Menu,
    X,
    Sun,
    Moon,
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

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();

    const [light, setLight] = useState(
        () => localStorage.getItem("skillspace-theme") === "light"
    );

    const [menuOpen, setMenuOpen] = useState(false);
    const [showLogout, setShowLogout] = useState(false);

    useEffect(() => {
        const syncTheme = (event) => {
            const nextTheme =
                event.detail?.theme ||
                localStorage.getItem("skillspace-theme") ||
                "dark";

            setLight(nextTheme === "light");
        };

        syncTheme({ detail: {} });

        window.addEventListener("skillspace-theme-change", syncTheme);

        return () => {
            window.removeEventListener("skillspace-theme-change", syncTheme);
        };
    }, []);

    const toggleTheme = () => {
        const nextTheme = light ? "dark" : "light";

        localStorage.setItem("skillspace-theme", nextTheme);
        document.documentElement.dataset.workspaceTheme = nextTheme;
        document.body.dataset.workspaceTheme = nextTheme;

        setLight(nextTheme === "light");

        window.dispatchEvent(
            new CustomEvent("skillspace-theme-change", {
                detail: { theme: nextTheme }
            })
        );
    };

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

    const profileImage = user?.profile_image
        ? /^https?:\/\//i.test(user.profile_image)
            ? user.profile_image
            : `http://localhost:5000${user.profile_image}`
        : "";

    const theme = light
        ? {
            sidebar: "bg-white border-[#dce3ed]",
            header: "bg-white/95 border-[#dce3ed]",
            panel: "bg-white border-[#dce3ed]",
            muted: "text-[#64748b]",
            link: "text-[#475569] hover:bg-[#f1f5f9] hover:text-[#172033]",
            active: "border-[#20b6a9]/40 bg-[#20b6a9]/10 text-[#159b90]",
            modal: "bg-white border-[#dce3ed] text-[#172033]",
            modalMuted: "text-[#64748b]",
            cancel: "border-[#dce3ed] text-[#475569] hover:bg-[#f1f5f9]"
        }
        : {
            sidebar: "bg-[#101a1d] border-white/10",
            header: "bg-[#101a1d]/95 border-white/10",
            panel: "bg-[#172326] border-white/10",
            muted: "text-slate-400",
            link: "text-slate-300 hover:bg-white/[0.07] hover:text-white",
            active: "border-[#20b6a9]/40 bg-[#20b6a9]/15 text-[#20b6a9]",
            modal: "bg-[#172326] border-white/20 text-white",
            modalMuted: "text-slate-400",
            cancel: "border-white/15 text-slate-200 hover:bg-white/5"
        };

    const confirmLogout = () => {
        setShowLogout(false);
        setMenuOpen(false);
        logout();
        navigate("/", { replace: true });
    };

    const NavigationLinks = ({ mobile = false }) => (
        <nav className="space-y-2">
            {navigation.map(({ label, path, icon: Icon }) => {
                const isPortfolio = path === "/profile#portfolio";

                const active = isPortfolio
                    ? location.pathname === "/profile" &&
                      location.hash === "#portfolio"
                    : location.pathname === path;

                return (
                    <NavLink
                        key={label}
                        to={path}
                        end={!isPortfolio}
                        onClick={() => mobile && setMenuOpen(false)}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-colors duration-200 ${
                            active
                                ? theme.active
                                : `border-transparent ${theme.link}`
                        }`}
                    >
                        <Icon size={19} />
                        <span>{label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );

    const AccountButton = ({ mobile = false }) => (
        <button
            type="button"
            onClick={() => {
                navigate("/profile");

                if (mobile) {
                    setMenuOpen(false);
                }
            }}
            className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${theme.panel}`}
        >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#20b6a9]/30 bg-[#20b6a9]/15 text-sm font-bold text-[#20b6a9]">
                {profileImage ? (
                    <img
                        src={profileImage}
                        alt="Profile"
                        className="h-full w-full object-cover"
                    />
                ) : (
                    initials || <UserRound size={20} />
                )}
            </div>

            <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-semibold ${light ? "text-[#172033]" : "text-white"}`}>
                    {fullName}
                </p>

                <p className={`truncate text-xs ${theme.muted}`}>
                    {email}
                </p>
            </div>
        </button>
    );

    const LogoutButton = ({ mobile = false }) => (
        <button
            type="button"
            onClick={() => {
                setShowLogout(true);

                if (mobile) {
                    setMenuOpen(false);
                }
            }}
            className={`mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${theme.link}`}
        >
            <LogOut size={18} />
            Log out
        </button>
    );

    return (
        <>
            <aside
                className={`fixed inset-y-0 left-0 z-40 hidden w-[245px] flex-col border-r p-5 lg:flex ${theme.sidebar}`}
            >
                <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className={`mb-12 text-left text-2xl font-extrabold tracking-tight ${light ? "text-[#172033]" : "text-white"}`}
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

            <header
                className={`sticky top-0 z-30 flex h-[70px] items-center justify-between border-b px-5 backdrop-blur-xl sm:px-8 lg:ml-[245px] ${theme.header}`}
            >
                <button
                    type="button"
                    className={`lg:hidden ${light ? "text-[#172033]" : "text-white"}`}
                    onClick={() => setMenuOpen(true)}
                    aria-label="Open navigation"
                >
                    <Menu size={23} />
                </button>

                <p className={`hidden text-sm font-semibold sm:block ${light ? "text-[#172033]" : "text-white"}`}>
                    SkillSpace
                    <span className={`font-normal ${theme.muted}`}>
                        {" "}/ Workspace
                    </span>
                </p>

                <div className="ml-auto flex items-center gap-3">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${theme.panel} ${light ? "text-[#172033]" : "text-white"}`}
                        aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
                        title={light ? "Dark mode" : "Light mode"}
                    >
                        {light ? <Moon size={19} /> : <Sun size={19} />}
                    </button>
                </div>
            </header>

            {menuOpen && (
                <div
                    className="fixed inset-0 z-[90] bg-black/60 lg:hidden"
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
                                className={`text-xl font-extrabold ${light ? "text-[#172033]" : "text-white"}`}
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

            {showLogout && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
                    onClick={() => setShowLogout(false)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="logout-title"
                        className={`w-full max-w-[430px] rounded-[20px] border p-7 shadow-2xl ${theme.modal}`}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                            <AlertCircle size={27} />
                        </div>

                        <h2 id="logout-title" className="text-xl font-bold">
                            Log out of SkillSpace?
                        </h2>

                        <p className={`mt-3 text-sm ${theme.modalMuted}`}>
                            Are you sure you want to end your session?
                        </p>

                        <div className="mt-7 grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setShowLogout(false)}
                                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${theme.cancel}`}
                            >
                                Stay
                            </button>

                            <button
                                type="button"
                                onClick={confirmLogout}
                                className="rounded-xl bg-[#20b6a9] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
                            >
                                Yes, log out
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </>
    );
}