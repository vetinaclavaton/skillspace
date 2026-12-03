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

export default function RegisterPage() {
    const navigate = useNavigate();
    const { register, loading } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [light, setLight] = useState(
        () => localStorage.getItem("skillspace-theme") === "light"
    );

    const [form, setForm] = useState({
        full_name: "",
        email: "",
        password: "",
        confirmPassword: "",
        agree: false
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
            error: "border-red-200 bg-red-50 text-red-600",
            success: "border-[#20b6a9]/20 bg-[#20b6a9]/10 text-[#159b90]"
        }
        : {
            page: "bg-[#0d1517] text-white",
            card: "border-white/10 bg-[#172326]/80 shadow-black/30",
            heading: "text-white",
            muted: "text-slate-400",
            label: "text-slate-200",
            input: "border-white/10 bg-white/[0.06] text-white placeholder:text-slate-500",
            iconButton: "border-white/10 bg-white/[0.06] text-white",
            error: "border-red-400/20 bg-red-500/10 text-red-300",
            success: "border-[#20b6a9]/20 bg-[#20b6a9]/10 text-[#65d8ce]"
        };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm({
            ...form,
            [name]: type === "checkbox" ? checked : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (form.password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (!form.agree) {
            setError("Please agree to the Terms of Service and Privacy Policy.");
            return;
        }

        const result = await register({
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            password: form.password
        });

        if (result.success) {
            setSuccess("Account created successfully! Redirecting...");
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

            <div className={`relative z-10 w-full max-w-[480px] rounded-3xl border p-7 shadow-2xl backdrop-blur-2xl sm:p-10 ${theme.card}`}>

                <div className="mb-7 flex items-center justify-between gap-3">
                    <Link
                        to="/"
                        className={`inline-flex items-center gap-2 text-sm transition hover:text-[#20b6a9] ${theme.muted}`}
                    >
                        <ArrowLeft size={16} />
                        Back to home
                    </Link>

                    <p className={`text-xs sm:text-sm ${theme.muted}`}>
                        Already a member?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-[#20b6a9] hover:text-[#65d8ce]"
                        >
                            Log in
                        </Link>
                    </p>
                </div>

                <div className="mb-7">
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#20b6a9]">
                        Your next chapter
                    </p>

                    <h1 className={`text-3xl font-bold tracking-tight sm:text-4xl ${theme.heading}`}>
                        Make room for possibility.
                    </h1>

                    <p className={`mt-3 text-sm ${theme.muted}`}>
                        Create your account and join SkillSpace.
                    </p>
                </div>

                {error && (
                    <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${theme.error}`}>
                        {error}
                    </div>
                )}

                {success && (
                    <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${theme.success}`}>
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="full_name"
                            className={`mb-2 block text-sm font-medium ${theme.label}`}
                        >
                            Full name
                        </label>

                        <input
                            id="full_name"
                            name="full_name"
                            type="text"
                            value={form.full_name}
                            onChange={handleChange}
                            placeholder="Your first and last name"
                            autoComplete="name"
                            required
                            className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15 ${theme.input}`}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="email"
                            className={`mb-2 block text-sm font-medium ${theme.label}`}
                        >
                            Email address
                        </label>

                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@university.edu"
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
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Create a strong password"
                                autoComplete="new-password"
                                required
                                className={`w-full rounded-xl border px-4 py-3.5 pr-12 text-sm outline-none transition focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15 ${theme.input}`}
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className={`absolute right-4 top-1/2 -translate-y-1/2 transition hover:text-[#20b6a9] ${theme.muted}`}
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                            </button>
                        </div>

                        <p className={`mt-2 text-xs ${theme.muted}`}>
                            Use at least 8 characters.
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className={`mb-2 block text-sm font-medium ${theme.label}`}
                        >
                            Confirm password
                        </label>

                        <div className="relative">
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type={showConfirmPassword ? "text" : "password"}
                                value={form.confirmPassword}
                                onChange={handleChange}
                                placeholder="Re-enter your password"
                                autoComplete="new-password"
                                required
                                className={`w-full rounded-xl border px-4 py-3.5 pr-12 text-sm outline-none transition focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15 ${theme.input}`}
                            />

                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className={`absolute right-4 top-1/2 -translate-y-1/2 transition hover:text-[#20b6a9] ${theme.muted}`}
                                aria-label="Toggle confirm password visibility"
                            >
                                {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                            </button>
                        </div>
                    </div>

                    <label className={`flex cursor-pointer items-start gap-3 text-xs leading-5 ${theme.muted}`}>
                        <input
                            type="checkbox"
                            name="agree"
                            checked={form.agree}
                            onChange={handleChange}
                            className="mt-0.5 h-4 w-4 accent-[#20b6a9]"
                        />

                        <span>
                            I agree to SkillSpace's{" "}
                            <a href="#" className="text-[#20b6a9] hover:underline">
                                Terms of Service
                            </a>
                            {" "}and{" "}
                            <a href="#" className="text-[#20b6a9] hover:underline">
                                Privacy Policy
                            </a>.
                        </span>
                    </label>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-4 font-semibold text-white shadow-lg shadow-[#20b6a9]/15 transition hover:-translate-y-0.5 hover:bg-[#159b90] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Creating account..." : "Create account"}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <p className={`mt-6 text-center text-xs ${theme.muted}`}>
                    One account. Offer services, find talent, and post projects.
                </p>
            </div>
        </main>
    );
}