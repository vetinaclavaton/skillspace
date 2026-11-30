
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Eye,
    EyeOff,
    ArrowRight,
    ArrowLeft
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const navigate = useNavigate();
    const { login, loading } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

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
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0d1517] px-5 py-10 text-white">

            {/* Background glow */}
            <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#20b6a9]/20 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-[#159b90]/15 blur-[130px]" />

            {/* Login card */}
            <div className="relative z-10 w-full max-w-[420px] rounded-3xl border border-white/10 bg-[#172326]/80 p-7 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-10">

                <Link
                    to="/"
                    className="mb-8 block text-center text-xl font-extrabold tracking-tight"
                >
                    SkillSpace<span className="text-[#20b6a9]">.</span>
                </Link>

                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Welcome back
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Log in to your SkillSpace account.
                    </p>
                </div>

                {error && (
                    <div className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Email */}
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-medium text-slate-200"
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
                            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium text-slate-200"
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
                                className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#20b6a9]"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-4 font-semibold text-white shadow-lg shadow-[#20b6a9]/15 transition hover:-translate-y-0.5 hover:bg-[#159b90] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Logging in..." : "Log in"}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <p className="mt-7 text-center text-sm text-slate-400">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="font-semibold text-[#20b6a9] transition hover:text-[#65d8ce]"
                    >
                        Create an account
                    </Link>
                </p>

                <div className="mt-7 border-t border-white/10 pt-5 text-center">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-xs text-slate-500 transition hover:text-[#20b6a9]"
                    >
                        <ArrowLeft size={14} />
                        Back to SkillSpace
                    </Link>
                </div>
            </div>
        </main>
    );
}
