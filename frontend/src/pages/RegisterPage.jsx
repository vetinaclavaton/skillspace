
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Eye,
    EyeOff,
    ArrowRight,
    ArrowLeft
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
    const navigate = useNavigate();
    const { register, loading } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        full_name: "",
        email: "",
        password: "",
        confirmPassword: "",
        agree: false
    });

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
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0d1517] px-5 py-10 text-white">

            {/* Background glow */}
            <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#20b6a9]/20 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-[#159b90]/15 blur-[130px]" />

            {/* Register card */}
            <div className="relative z-10 w-full max-w-[480px] rounded-3xl border border-white/10 bg-[#172326]/80 p-7 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-10">

                <div className="mb-7 flex items-center justify-between gap-3">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-[#20b6a9]"
                    >
                        <ArrowLeft size={16} />
                        Back to home
                    </Link>

                    <p className="text-xs text-slate-400 sm:text-sm">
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

                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                        Make room for possibility.
                    </h1>

                    <p className="mt-3 text-sm text-slate-400">
                        Create your account and join SkillSpace.
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {error}
                    </div>
                )}

                {/* Success */}
                {success && (
                    <div className="mb-5 rounded-xl border border-[#20b6a9]/20 bg-[#20b6a9]/10 px-4 py-3 text-sm text-[#65d8ce]">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Full name */}
                    <div>
                        <label
                            htmlFor="full_name"
                            className="mb-2 block text-sm font-medium text-slate-200"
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
                            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15"
                        />
                    </div>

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
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@university.edu"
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
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Create a strong password"
                                autoComplete="new-password"
                                required
                                className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#20b6a9]"
                                aria-label="Toggle password visibility"
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                            Use at least 8 characters.
                        </p>
                    </div>

                    {/* Confirm password */}
                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="mb-2 block text-sm font-medium text-slate-200"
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
                                className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/15"
                            />

                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#20b6a9]"
                                aria-label="Toggle confirm password visibility"
                            >
                                {showConfirmPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>
                    </div>

                    {/* Terms */}
                    <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-slate-400">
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

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-4 font-semibold text-white shadow-lg shadow-[#20b6a9]/15 transition hover:-translate-y-0.5 hover:bg-[#159b90] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Creating account..." : "Create account"}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-slate-500">
                    One account. Offer services, find talent, and post projects.
                </p>
            </div>
        </main>
    );
}
