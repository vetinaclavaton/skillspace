import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Eye,
    EyeOff,
    ArrowRight,
    ArrowLeft,
    Sun,
    Moon
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const navigate = useNavigate();
    const { login, loading, user, isAuthenticated } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const [light, setLight] = useState(
        () => localStorage.getItem("skillspace-theme") === "light"
    );

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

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

    useEffect(() => {
        if (isAuthenticated && user) {
            navigate(
                user.role === "admin" ? "/admin" : "/dashboard",
                { replace: true }
            );
        }
    }, [isAuthenticated, user, navigate]);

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

    const theme = light
        ? {
            page: "bg-[#f4f7f8] text-[#172124]",
            card: "border-slate-200 bg-white/85 shadow-slate-900/10",
            heading: "text-[#172124]",
            muted: "text-slate-500",
            label: "text-slate-700",
            input: "border-slate-200 bg-white text-[#172124] placeholder:text-slate-400",
            iconButton: "border-slate-200 bg-white text-[#172124]",
            divider: "border-slate-200",
            error: "border-red-200 bg-red-50 text-red-600"
        }
        : {
            page: "bg-[#0d1517] text-white",
            card: "border-white/10 bg-[#172326]/80 shadow-black/30",
            heading: "text-white",
            muted: "text-slate-400",
            label: "text-slate-200",
            input: "border-white/10 bg-white/[0.06] text-white placeholder:text-slate-500",
            iconButton: "border-white/10 bg-white/[0.06] text-white",
            divider: "border-white/10",
            error: "border-red-400/20 bg-red-500/10 text-red-300"
        };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const result = await login(
            form.email.trim(),
            form.password
        );

        if (result.success) {
            navigate("/dashboard", { replace: true });
        } else {
            setError(result.message);
        }
    };

    return (
        <main className={`relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 transition-colors duration-300 ${theme.page}`}>

            <button
                type="button"
                onClick={toggleTheme}
                className={`absolute right-6 top-6 z-20 flex h-11 w-11 items-center justify-center rounded-full border transition hover:border-[#20b6a9] hover:text-[#20b6a9] ${theme.iconButton}`}
                aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
                title={light ? "Dark mode" : "Light mode"}
            >
                {light ? <Moon size={19} /> : <Sun size={19} />}
            </button>

            <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#20b6a9]/20 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-[#159b90]/15 blur-[130px]" />

            <div className={`relative z-10 w-full max-w-[420px] rounded-3xl border p-7 shadow-2xl backdrop-blur-2xl sm:p-10 ${theme.card}`}>

                <Link
                    to="/"
                    className={`mb-8 block text-center text-xl font-extrabold tracking-tight ${theme.heading}`}
                >
                    SkillSpace<span className="text-[#20b6a9]">.</span>
                </Link>

                <div className="mb-8 text-center">
                    <h1 className={`text-3xl font-bold tracking-tight ${theme.heading}`}>
                        Welcome back
                    </h1>
                    <p className={`mt-2 text-sm ${theme.muted}`}>
                        Log in to your SkillSpace account.
                    </p>
                </div>

                {error && (
                    <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${theme.error}`}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="email"
                            className={`mb-2 block text-sm font-medium ${theme.label}`}
                        >
                            Email address
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                            className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15 ${theme.input}`}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className={`mb-2 block text-sm font-medium ${theme.label}`}
                        >
                            Password
                        </label>

                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                                className={`w-full rounded-xl border px-4 py-3.5 pr-12 text-sm outline-none transition focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15 ${theme.input}`}
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className={`absolute right-4 top-1/2 -translate-y-1/2 transition hover:text-[#20b6a9] ${theme.muted}`}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-4 font-semibold text-white shadow-lg shadow-[#20b6a9]/15 transition hover:-translate-y-0.5 hover:bg-[#159b90] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Logging in..." : "Log in"}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <p className={`mt-7 text-center text-sm ${theme.muted}`}>
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="font-semibold text-[#20b6a9] transition hover:text-[#65d8ce]"
                    >
                        Create an account
                    </Link>
                </p>

                <div className={`mt-7 border-t pt-5 text-center ${theme.divider}`}>
                    <Link
                        to="/"
                        className={`inline-flex items-center gap-2 text-xs transition hover:text-[#20b6a9] ${theme.muted}`}
                    >
                        <ArrowLeft size={14} />
                        Back to SkillSpace
                    </Link>
                </div>
            </div>
        </main>
    );
}