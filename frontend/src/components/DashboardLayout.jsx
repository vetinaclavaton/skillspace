
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";

export default function DashboardLayout({ children }) {
    const { user } = useAuth();

    const [light, setLight] = useState(
        () => localStorage.getItem("skillspace-theme") === "light"
    );

    const termsKey = `skillspace-terms-accepted-${user?.id || "guest"}`;

    const [termsAccepted, setTermsAccepted] = useState(
        () => localStorage.getItem(termsKey) === "yes"
    );

    // Set the theme on the whole application.
    useEffect(() => {
        const nextTheme = light ? "light" : "dark";

        localStorage.setItem("skillspace-theme", nextTheme);

        document.documentElement.dataset.workspaceTheme = nextTheme;

        document.body.dataset.workspaceTheme = nextTheme;

        window.dispatchEvent(
            new CustomEvent("skillspace-theme-change", {
                detail: { theme: nextTheme }
            })
        );
    }, [light]);

    // Listen for theme changes from Navbar.
    useEffect(() => {
        const syncTheme = (event) => {
            const nextTheme =
                event.detail?.theme ||
                localStorage.getItem("skillspace-theme") ||
                "dark";

            setLight(nextTheme === "light");
        };

        window.addEventListener("skillspace-theme-change", syncTheme);

        return () => {
            window.removeEventListener("skillspace-theme-change", syncTheme);
        };
    }, []);

    // Update Terms acceptance when the logged-in account changes.
    useEffect(() => {
        setTermsAccepted(
            localStorage.getItem(termsKey) === "yes"
        );
    }, [termsKey]);

    const theme = light
        ? {
            page: "bg-[#f3f6fa] text-[#172033]",
            modal: "bg-white border-[#dce3ed] text-[#172033]",
            muted: "text-[#64748b]"
        }
        : {
            page: "bg-[#0d1517] text-[#f4f6f7]",
            modal: "bg-[#172326] border-white/20 text-white",
            muted: "text-slate-400"
        };

    const acceptTerms = () => {
        localStorage.setItem(termsKey, "yes");
        setTermsAccepted(true);
    };

    return (
        <div
            data-workspace-theme={light ? "light" : "dark"}
            className={`min-h-screen transition-colors duration-300 ${theme.page}`}
        >
            {/* NAVIGATION */}
            <Navbar />

            {/* PAGE CONTENT */}
            <main className="min-h-[calc(100vh-70px)] p-5 sm:p-8 lg:ml-[245px]">
                {children}
            </main>

            {/* TERMS AND CONDITIONS MODAL */}
            {!termsAccepted && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="terms-title"
                        className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl ${theme.modal}`}
                    >
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#20b6a9]">
                            Before you continue
                        </p>

                        <h2
                            id="terms-title"
                            className="text-2xl font-bold"
                        >
                            SkillSpace Terms and Conditions
                        </h2>

                        <div className={`mt-4 max-h-64 space-y-3 overflow-y-auto pr-2 text-sm leading-6 ${theme.muted}`}>
                            <p>
                                <strong>1. Student community.</strong>{" "}
                                SkillSpace is intended to help students share skills,
                                discover services, and collaborate respectfully.
                            </p>

                            <p>
                                <strong>2. Accurate information.</strong>{" "}
                                You agree to provide truthful profile details,
                                service descriptions, project posts, rates, and availability.
                            </p>

                            <p>
                                <strong>3. Respectful conduct.</strong>{" "}
                                Harassment, scams, plagiarism, impersonation,
                                and unlawful content are not allowed.
                            </p>

                            <p>
                                <strong>4. Agreements and payments.</strong>{" "}
                                Discuss scope, deadlines, and payment terms clearly
                                before accepting work.
                            </p>

                            <p>
                                <strong>5. Your content.</strong>{" "}
                                You must have permission to upload images,
                                portfolios, and other materials you publish.
                            </p>

                            <p>
                                <strong>6. Account safety.</strong>{" "}
                                Keep your login credentials private.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={acceptTerms}
                            className="mt-6 w-full rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
                        >
                            I have read and agree
                        </button>
                    </section>
                </div>
            )}
        </div>
    );
}
