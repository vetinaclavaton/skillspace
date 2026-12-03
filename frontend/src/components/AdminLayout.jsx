
import { useEffect, useState } from "react";
import {
    NavLink,
    Outlet,
    useLocation,
    useNavigate
} from "react-router-dom";

import {
    LayoutDashboard,
    Users,
    Layers3,
    BriefcaseBusiness,
    Flag,
    Star,
    Settings,
    Sun,
    Moon,
    Menu,
    X,
    LogOut,
    AlertCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

/* =========================================================
   ADMIN NAVIGATION
========================================================= */

const navigation = [
    {
        label: "Overview",
        path: "/admin",
        icon: LayoutDashboard,
        end: true
    },
    {
        label: "Users",
        path: "/admin/users",
        icon: Users
    },
    {
        label: "Services",
        path: "/admin/services",
        icon: Layers3
    },
    {
        label: "Projects",
        path: "/admin/projects",
        icon: BriefcaseBusiness
    },
    {
        label: "Reports",
        path: "/admin/reports",
        icon: Flag
    },
    {
        label: "Reviews",
        path: "/admin/reviews",
        icon: Star
    },
    {
        label: "Settings",
        path: "/admin/settings",
        icon: Settings
    }
];

/* =========================================================
   ADMIN LAYOUT
========================================================= */

export default function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    const { user, logout } = useAuth();

    const [light, setLight] = useState(() => {
        return (
            localStorage.getItem("skillspace-theme") === "light" ||
            document.documentElement.dataset.workspaceTheme === "light"
        );
    });

    const [menuOpen, setMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    /* =====================================================
       THEME SYNCHRONIZATION
    ===================================================== */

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

        return () => {
            window.removeEventListener("skillspace-theme-change", syncTheme);
        };
    }, []);

    /* =====================================================
       APPLY THEME
    ===================================================== */

    useEffect(() => {
        const currentTheme = light ? "light" : "dark";

        localStorage.setItem("skillspace-theme", currentTheme);

        document.documentElement.dataset.workspaceTheme = currentTheme;
        document.body.dataset.workspaceTheme = currentTheme;

        window.dispatchEvent(
            new CustomEvent("skillspace-theme-change", {
                detail: {
                    theme: currentTheme
                }
            })
        );
    }, [light]);

    /* =====================================================
       CLOSE MOBILE SIDEBAR AFTER NAVIGATION
    ===================================================== */

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    /* =====================================================
       ADMIN PROFILE INFORMATION
    ===================================================== */

    const fullName =
        user?.full_name ||
        user?.fullName ||
        user?.name ||
        user?.email?.split("@")[0] ||
        "Administrator";

    const email = user?.email || "SkillSpace Administrator";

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

    /* =====================================================
       THEME COLORS
    ===================================================== */

    const theme = light
        ? {
            page: "bg-[#f3f6fa] text-[#172033]",
            sidebar: "bg-white border-[#dce3ed]",
            header: "bg-white/95 border-[#dce3ed]",
            panel: "bg-white border-[#dce3ed] shadow-sm",
            muted: "text-[#718096]",

            nav: "text-[#475569] hover:bg-[#eef2f8] hover:text-[#172033]",

            account:
                "bg-[#f8fafc] border-[#dce3ed] hover:bg-[#eef2f8]",

            modal: "bg-white border-[#dce3ed] text-[#172033]",

            modalMuted: "text-[#64748b]",

            cancel:
                "border-[#dce3ed] text-[#475569] hover:bg-[#f1f5f9]"
        }
        : {
            page: "bg-[#0d1517] text-[#f4f6f7]",
            sidebar: "bg-[#101a1d] border-white/10",
            header: "bg-[#101a1d]/95 border-white/10",
            panel: "bg-[#172326] border-white/10",
            muted: "text-slate-400",

            nav: "text-slate-300 hover:bg-white/[0.07] hover:text-white",

            account:
                "bg-[#172326] border-white/10 hover:bg-white/[0.08]",

            modal: "bg-[#172326] border-white/20 text-white",

            modalMuted: "text-slate-400",

            cancel:
                "border-white/15 text-slate-200 hover:bg-white/5"
        };

    /* =====================================================
       LOGOUT
    ===================================================== */

    const confirmLogout = () => {
        setShowLogoutConfirm(false);

        logout();

        navigate("/", {
            replace: true
        });
    };

    /* =====================================================
       NAVIGATION LINKS
    ===================================================== */

    const NavigationLinks = ({ mobile = false }) => (
        <nav className="space-y-2">
            {navigation.map(({ label, path, icon: Icon, end }) => (
                <NavLink
                    key={label}
                    to={path}
                    end={!!end}
                    onClick={() => {
                        if (mobile) {
                            setMenuOpen(false);
                        }
                    }}
                    className={({ isActive }) => `
                        flex items-center gap-3
                        rounded-xl border
                        px-4 py-3
                        text-sm font-medium
                        transition-colors duration-200

                        ${
                            isActive
                                ? light
                                    ? "border-[#20b6a9]/40 bg-[#20b6a9]/10 text-[#159b90]"
                                    : "border-[#20b6a9]/40 bg-[#20b6a9]/15 text-[#20b6a9]"
                                : `border-transparent ${theme.nav}`
                        }
                    `}
                >
                    <Icon size={19} strokeWidth={1.9} />

                    <span>{label}</span>
                </NavLink>
            ))}
        </nav>
    );

    /* =====================================================
       ADMIN PROFILE CARD
    ===================================================== */

    const AccountButton = ({ mobile = false }) => (
        <button
            type="button"
            onClick={() => {
                navigate("/admin/account");

                if (mobile) {
                    setMenuOpen(false);
                }
            }}
            className={`
                flex w-full items-center gap-3
                rounded-xl border p-3
                text-left transition-colors
                ${theme.account}
            `}
        >
            <div
                className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    overflow-hidden rounded-full
                    border border-[#20b6a9]/30
                    bg-[#20b6a9]/15
                    text-sm font-bold text-[#20b6a9]
                "
            >
                {profileImage ? (
                    <img
                        src={profileImage}
                        alt="Administrator"
                        className="h-full w-full object-cover"
                    />
                ) : (
                    initials || "A"
                )}
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                    {fullName}
                </p>

                <p className={`truncate text-xs ${theme.muted}`}>
                    {email}
                </p>
            </div>
        </button>
    );

    /* =====================================================
       LOGOUT BUTTON
    ===================================================== */

    const LogoutButton = ({ mobile = false }) => (
        <button
            type="button"
            onClick={() => {
                setShowLogoutConfirm(true);

                if (mobile) {
                    setMenuOpen(false);
                }
            }}
            className={`
                mt-3 flex w-full items-center gap-3
                rounded-xl px-3 py-3
                text-sm transition-colors
                ${theme.nav}
            `}
        >
            <LogOut size={18} />

            <span>Log out</span>
        </button>
    );

    /* =====================================================
       MAIN RETURN
    ===================================================== */

    return (
        <div
            data-workspace-theme={light ? "light" : "dark"}
            className={`min-h-screen transition-colors duration-300 ${theme.page}`}
        >

            {/* =============================================
                DESKTOP SIDEBAR
            ============================================= */}

            <aside
                className={`
                    fixed inset-y-0 left-0 z-40
                    hidden w-[245px]
                    flex-col border-r p-5
                    lg:flex
                    ${theme.sidebar}
                `}
            >
                {/* LOGO */}

                <button
                    type="button"
                    onClick={() => navigate("/admin")}
                    className="
                        mb-12 text-left
                        text-2xl font-extrabold
                        tracking-tight
                    "
                >
                    SkillSpace<span className="text-[#20b6a9]">.</span>
                </button>

                {/* NAVIGATION */}

                <div className="flex-1">
                    <NavigationLinks />
                </div>

                {/* ADMIN PROFILE AND LOGOUT */}

                <div className="mt-8">
                    <AccountButton />

                    <LogoutButton />
                </div>
            </aside>

            {/* =============================================
                MOBILE SIDEBAR
            ============================================= */}

            {menuOpen && (
                <div
                    className="
                        fixed inset-0 z-50
                        bg-black/60
                        lg:hidden
                    "
                    onClick={() => setMenuOpen(false)}
                >
                    <aside
                        className={`
                            flex h-full w-[280px]
                            flex-col border-r p-5
                            ${theme.sidebar}
                        `}
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* MOBILE LOGO */}

                        <div className="mb-10 flex items-center justify-between">
                            <button
                                type="button"
                                onClick={() => {
                                    navigate("/admin");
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

                        {/* MOBILE NAVIGATION */}

                        <div className="flex-1">
                            <NavigationLinks mobile />
                        </div>

                        {/* MOBILE PROFILE */}

                        <div className="mt-6">
                            <AccountButton mobile />

                            <LogoutButton mobile />
                        </div>
                    </aside>
                </div>
            )}

            {/* =============================================
                MAIN CONTENT AREA
            ============================================= */}

            <div className="lg:pl-[245px]">

                {/* TOP HEADER */}

                <header
                    className={`
                        sticky top-0 z-30
                        flex h-[70px]
                        items-center justify-between
                        border-b px-5
                        backdrop-blur-xl
                        sm:px-8
                        ${theme.header}
                    `}
                >
                    {/* MOBILE MENU BUTTON */}

                    <button
                        type="button"
                        className="lg:hidden"
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open navigation"
                    >
                        <Menu size={23} />
                    </button>

                    {/* BREADCRUMB */}

                    <p className="hidden text-sm font-semibold sm:block">
                        SkillSpace

                        <span className={`font-normal ${theme.muted}`}>
                            {" "}/ Workspace
                        </span>
                    </p>

                    {/* THEME SWITCH */}

                    <div className="ml-auto flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setLight((previous) => !previous)}
                            className={`
                                flex h-10 w-10
                                items-center justify-center
                                rounded-full border
                                transition-colors
                                ${theme.panel}
                            `}
                            aria-label={
                                light
                                    ? "Switch to dark mode"
                                    : "Switch to light mode"
                            }
                            title={light ? "Dark mode" : "Light mode"}
                        >
                            {light ? (
                                <Moon size={19} />
                            ) : (
                                <Sun size={19} />
                            )}
                        </button>
                    </div>
                </header>

                {/* =========================================
                    ADMIN PAGE CONTENT
                ========================================= */}

                <main className="min-h-[calc(100vh-70px)] p-5 sm:p-8">
                    <Outlet />
                </main>
            </div>

            {/* =============================================
                LOGOUT CONFIRMATION MODAL
            ============================================= */}

            {showLogoutConfirm && (
                <div
                    className="
                        fixed inset-0 z-[200]
                        flex items-center justify-center
                        bg-black/60 p-4
                        backdrop-blur-sm
                    "
                    onClick={() => setShowLogoutConfirm(false)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="admin-logout-title"
                        className={`
                            w-full max-w-sm
                            rounded-2xl border p-6
                            shadow-2xl
                            ${theme.modal}
                        `}
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* ICON */}

                        <div
                            className="
                                mb-4 flex h-12 w-12
                                items-center justify-center
                                rounded-full
                                bg-red-500/10 text-red-500
                            "
                        >
                            <AlertCircle size={25} />
                        </div>

                        {/* MESSAGE */}

                        <h2
                            id="admin-logout-title"
                            className="text-lg font-bold"
                        >
                            Log out of SkillSpace?
                        </h2>

                        <p className={`mt-2 text-sm ${theme.modalMuted}`}>
                            Are you sure you want to end your administrator session?
                        </p>

                        {/* ACTION BUTTONS */}

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowLogoutConfirm(false)}
                                className={`
                                    flex-1 rounded-xl border
                                    px-4 py-3 text-sm
                                    font-semibold transition
                                    ${theme.cancel}
                                `}
                            >
                                Stay
                            </button>

                            <button
                                type="button"
                                onClick={confirmLogout}
                                className="
                                    flex-1 rounded-xl
                                    bg-red-600 px-4 py-3
                                    text-sm font-bold text-white
                                    transition hover:bg-red-700
                                "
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
