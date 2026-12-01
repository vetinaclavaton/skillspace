
import { useEffect, useState } from "react";
import {
  NavLink,
  useLocation,
  useNavigate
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
  { label: "My Portfolio", path: "/profile#portfolio", icon: FolderOpen },
  { label: "My Requests", path: "/requests", icon: Inbox },
  { label: "Settings", path: "/settings", icon: Settings }
];

export default function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout } = useAuth();

  // Restore the previously selected theme when changing pages or refreshing.
  const [light, setLight] = useState(() => {
    return localStorage.getItem("skillspace-theme") === "light";
  });

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      "skillspace-theme",
      light ? "light" : "dark"
    );
  }, [light]);

  const fullName =
    user?.full_name ||
    user?.fullName ||
    user?.name ||
    user?.email?.split("@")[0] ||
    "Your account";

  const email = user?.email || "SkillSpace member";

  const initials = fullName
    .split(" ")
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
        account: "bg-[#f8fafc] border-[#dce3ed] hover:bg-[#eef2f8]",
        input: "bg-white border-[#dce3ed] text-[#172033]"
      }
    : {
        page: "bg-[#0d1517] text-[#f4f6f7]",
        sidebar: "bg-[#101a1d] border-white/10",
        header: "bg-[#101a1d]/95 border-white/10",
        panel: "bg-[#172326] border-white/10",
        muted: "text-slate-400",
        nav: "text-slate-300 hover:bg-white/[0.07] hover:text-white",
        account: "bg-[#172326] border-white/10 hover:bg-white/[0.08]",
        input: "bg-[#101a1d] border-white/15 text-white"
      };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const isNavigationActive = (item, isActive) => {
    if (item.path === "/profile#portfolio") {
      return (
        location.pathname === "/profile" &&
        location.hash === "#portfolio"
      );
    }

    return isActive;
  };

  const NavigationLinks = ({ mobile = false }) => (
    <nav className="space-y-2">
      {navigation.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={label}
          to={path}
          end
          onClick={() => {
            if (mobile) setMenuOpen(false);
          }}
          className={({ isActive }) => {
            const active = isNavigationActive(
              { label, path },
              isActive
            );

            return `
              flex items-center gap-3 rounded-xl border px-4 py-3
              text-sm font-medium
              transition-colors duration-200
              ${
                active
                  ? light
                    ? "border-[#20b6a9]/40 bg-[#20b6a9]/10 text-[#159b90]"
                    : "border-[#20b6a9]/40 bg-[#20b6a9]/15 text-[#20b6a9]"
                  : `border-transparent ${theme.nav}`
              }
            `;
          }}
        >
          <Icon size={19} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div
      data-workspace-theme={light ? "light" : "dark"}
      className={`min-h-screen ${theme.page} transition-colors duration-300`}
    >
      {/* DESKTOP SIDEBAR */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 hidden w-[245px]
          flex-col border-r p-5 lg:flex
          ${theme.sidebar}
        `}
      >
        <button
          onClick={() => navigate("/dashboard")}
          className="mb-12 text-left text-2xl font-extrabold tracking-tight"
        >
          <span className="text-[#20b6a9]">‹</span>
          SkillSpace
          <span className="text-[#20b6a9]"> ›</span>
        </button>

        <div className="flex-1">
          <NavigationLinks />
        </div>

        {/* CLICKABLE ACCOUNT CARD */}
        <button
          type="button"
          onClick={() => navigate("/profile")}
          className={`
            mt-8 flex w-full items-center gap-3
            rounded-xl border p-3 text-left
            transition-colors duration-200
            ${theme.account}
          `}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#20b6a9]/15 font-bold text-[#20b6a9]">
            {initials || <UserRound size={20} />}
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

        {/* LOGOUT */}
        <button
          type="button"
          onClick={handleLogout}
          className={`
            mt-3 flex items-center gap-3 rounded-xl
            px-3 py-3 text-sm transition-colors duration-200
            ${theme.nav}
          `}
        >
          <LogOut size={18} />
          Log out
        </button>
      </aside>

      {/* MOBILE SIDEBAR OVERLAY */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 lg:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className={`flex h-full w-[280px] flex-col border-r p-5 ${theme.sidebar}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-10 flex items-center justify-between">
              <button
                onClick={() => {
                  navigate("/dashboard");
                  setMenuOpen(false);
                }}
                className="text-xl font-extrabold"
              >
                <span className="text-[#20b6a9]">‹</span>
                SkillSpace
                <span className="text-[#20b6a9]"> ›</span>
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation"
                className={theme.muted}
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1">
              <NavigationLinks mobile />
            </div>

            <button
              type="button"
              onClick={() => {
                navigate("/profile");
                setMenuOpen(false);
              }}
              className={`mt-6 flex items-center gap-3 rounded-xl border p-3 text-left ${theme.account}`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#20b6a9]/15 font-bold text-[#20b6a9]">
                {initials || <UserRound size={20} />}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {fullName}
                </p>
                <p className={`truncate text-xs ${theme.muted}`}>
                  {email}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className={`mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${theme.nav}`}
            >
              <LogOut size={18} />
              Log out
            </button>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="lg:pl-[245px]">
        {/* TOP HEADER */}
        <header
          className={`
            sticky top-0 z-30 flex h-[70px]
            items-center justify-between border-b
            px-5 backdrop-blur-xl sm:px-8
            ${theme.header}
          `}
        >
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
            {/* THEME SWITCH */}
            <button
              type="button"
              onClick={() => setLight((previous) => !previous)}
              className={`
                flex h-10 w-10 items-center justify-center
                rounded-full border transition-colors duration-200
                ${theme.panel}
              `}
              aria-label={
                light ? "Switch to dark mode" : "Switch to light mode"
              }
              title={light ? "Dark mode" : "Light mode"}
            >
              {light ? <Moon size={19} /> : <Sun size={19} />}
            </button>

            {/* DESKTOP LOGOUT */}
            <button
              type="button"
              onClick={handleLogout}
              className={`
                hidden items-center gap-2 text-sm
                transition-colors duration-200 sm:flex
                ${theme.muted}
                hover:text-[#20b6a9]
              `}
            >
              <LogOut size={17} />
              Log out
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="min-h-[calc(100vh-70px)] p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
