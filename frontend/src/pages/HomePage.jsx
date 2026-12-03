
import { useEffect, useState } from "react";
import {
    ArrowRight,
    ArrowUpRight,
    UserRoundPlus,
    ScanSearch,
    Handshake,
    Menu,
    X,
    ChevronDown,
    Sun,
    Moon,
    CalendarDays,
    ExternalLink,
    Star
} from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Create your profile",
        description: "Show your skills and what you can do.",
        icon: UserRoundPlus
    },
    {
        number: "02",
        title: "Find opportunities",
        description: "Discover projects, services, and connections.",
        icon: ScanSearch
    },
    {
        number: "03",
        title: "Work together",
        description: "Collaborate and build your experience.",
        icon: Handshake
    }
];

const projects = [
    {
        category: "Prints",
        title: "Creative Print Designs",
        year: "2026",
        description: "Creative layouts, print materials, and personalized designs made by students.",
        placeholder: "PRINT PROJECT IMAGE"
    },
    {
        category: "Digital Design",
        title: "Website & UI Designs",
        year: "2026",
        description: "Modern website layouts and digital experiences designed by student creators.",
        placeholder: "DIGITAL PROJECT IMAGE"
    },
    {
        category: "Marketing",
        title: "Promotional Graphics",
        year: "2026",
        description: "Eye-catching posters, social media graphics, and promotional materials.",
        placeholder: "MARKETING PROJECT IMAGE"
    }
];

export default function HomePage() {
    const [menuOpen, setMenuOpen] = useState(false);

    // READ THE SAVED THEME
    // Uses the same localStorage key as DashboardLayout.
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem("skillspace-theme") !== "light";
    });

    // APPLY THE CURRENT THEME AND SHARE IT WITH THE APP
    useEffect(() => {
        const nextTheme = darkMode ? "dark" : "light";

        localStorage.setItem("skillspace-theme", nextTheme);

        document.documentElement.dataset.workspaceTheme = nextTheme;
        document.body.dataset.workspaceTheme = nextTheme;

        window.dispatchEvent(
            new CustomEvent("skillspace-theme-change", {
                detail: { theme: nextTheme }
            })
        );
    }, [darkMode]);

    // LISTEN FOR THEME CHANGES FROM DASHBOARDLAYOUT
    useEffect(() => {
        const syncTheme = (event) => {
            const nextTheme =
                event.detail?.theme ||
                localStorage.getItem("skillspace-theme") ||
                "dark";

            setDarkMode(nextTheme !== "light");
        };

        window.addEventListener(
            "skillspace-theme-change",
            syncTheme
        );

        return () => {
            window.removeEventListener(
                "skillspace-theme-change",
                syncTheme
            );
        };
    }, []);

    const theme = darkMode
        ? {
            page: "bg-[#0d1517] text-[#f4f6f7]",
            nav: "bg-[#0d1517]/95 border-white/[0.08]",
            muted: "text-slate-400",
            secondary: "bg-[#111d20]",
            glass: "border-white/10 bg-white/[0.06] shadow-black/10",
            card: "border-white/10 bg-white/[0.04]",
            heading: "text-white",
            footer: "border-white/10",
            placeholder: "bg-[#142629] border-white/15",
            switch: "border-white/10 bg-white/[0.05] text-slate-300",
            menu: "bg-[#111d20] border-white/10",
            projectCard: "border-white/[0.07] bg-[#141e21]",
            projectImage: "bg-[#e9edef]",
            projectTitle: "text-white",
            projectDescription: "text-slate-400",
            projectMeta: "text-slate-500",
            projectLink: "text-[#20b6a9]",
            projectBadge: "border-white/10 bg-white/80 text-[#159b90]",
            featuredBadge: "border-slate-200 bg-white/80 text-amber-600",
            serviceCard: "bg-white/90 border-white shadow-lg"
        }
        : {
            page: "bg-[#f4f7f8] text-[#172124]",
            nav: "bg-[#f4f7f8]/95 border-slate-200",
            muted: "text-slate-500",
            secondary: "bg-[#eaf0f1]",
            glass: "border-slate-200 bg-white/75 shadow-md shadow-slate-900/[0.05]",
            card: "border-slate-200 bg-white/80 shadow-sm",
            heading: "text-[#172124]",
            footer: "border-slate-200",
            placeholder: "bg-[#e7eeee] border-slate-300",
            switch: "border-slate-200 bg-white text-slate-600",
            menu: "bg-white border-slate-200",
            projectCard: "border-slate-200 bg-[#edf1f4]",
            projectImage: "bg-white",
            projectTitle: "text-[#172124]",
            projectDescription: "text-slate-600",
            projectMeta: "text-slate-500",
            projectLink: "text-[#159b90]",
            projectBadge: "border-slate-200 bg-white/90 text-[#159b90]",
            featuredBadge: "border-slate-200 bg-white/90 text-amber-600",
            serviceCard: "bg-white border-slate-200 shadow-md"
        };

    return (
        <main className={`min-h-screen overflow-hidden transition-colors duration-300 ${theme.page}`}>

            {/* NAVBAR */}
            <header className={`sticky top-0 z-50 border-b backdrop-blur-xl ${theme.nav}`}>
                <nav className="mx-auto flex min-h-[76px] max-w-[1400px] items-center justify-between px-6 md:px-12">

                    <a href="/" className="text-2xl font-extrabold tracking-tight">
                        SkillSpace<span className="text-[#20b6a9]">.</span>
                    </a>

                    {/* DESKTOP NAVIGATION */}
                    <div className={`hidden items-center gap-1 rounded-full border p-1 backdrop-blur-xl md:flex ${theme.glass}`}>
                        <a href="#home" className="rounded-full bg-[#20b6a9] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#20b6a9]/20">
                            Home
                        </a>

                        <a href="#services" className={`rounded-full px-5 py-3 text-sm transition hover:text-[#20b6a9] ${theme.muted}`}>
                            Explore
                        </a>

                        <a href="#how-it-works" className={`rounded-full px-5 py-3 text-sm transition hover:text-[#20b6a9] ${theme.muted}`}>
                            How It Works
                        </a>

                        <a href="#about" className={`rounded-full px-5 py-3 text-sm transition hover:text-[#20b6a9] ${theme.muted}`}>
                            About
                        </a>
                    </div>

                    {/* RIGHT NAVIGATION BUTTONS */}
                    <div className="hidden items-center gap-4 md:flex">
                        <a href="/login" className={`text-sm font-semibold transition hover:text-[#20b6a9] ${theme.muted}`}>
                            Login
                        </a>

                        <a href="/register" className="rounded-full bg-[#20b6a9] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]">
                            Join SkillSpace
                        </a>

                        <button
                            onClick={() => setDarkMode((previous) => !previous)}
                            className={`flex h-11 w-11 items-center justify-center rounded-full border transition hover:border-[#20b6a9] hover:text-[#20b6a9] ${theme.switch}`}
                            aria-label="Toggle light and dark mode"
                            title="Toggle theme"
                        >
                            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                    </div>

                    {/* MOBILE NAVIGATION */}
                    <div className="flex items-center gap-2 md:hidden">
                        <button
                            onClick={() => setDarkMode((previous) => !previous)}
                            className={`rounded-full border p-3 ${theme.switch}`}
                            aria-label="Toggle theme"
                        >
                            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
                        </button>

                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className={`rounded-full border p-3 ${theme.switch}`}
                            aria-label="Toggle menu"
                        >
                            {menuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </nav>

                {menuOpen && (
                    <div className={`absolute left-0 top-full flex w-full flex-col gap-4 border-b p-6 backdrop-blur-xl md:hidden ${theme.menu}`}>
                        <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
                        <a href="#services" onClick={() => setMenuOpen(false)}>Explore</a>
                        <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
                        <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
                        <a href="/login">Login</a>
                        <a href="/register" className="rounded-full bg-[#20b6a9] px-5 py-3 text-center font-bold text-white">
                            Join SkillSpace
                        </a>
                    </div>
                )}
            </header>

            {/* HERO SECTION */}
            <section
                id="home"
                className="relative flex min-h-[calc(100svh-76px)] items-center px-6 py-14 md:px-12 md:py-16"
            >
                <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">

                    {/* LEFT: HEADLINE */}
                    <div>
                        <div className={`mb-7 inline-flex items-center gap-3 rounded-full border px-5 py-3 backdrop-blur-md ${theme.glass}`}>
                            <span className="h-2.5 w-2.5 rounded-full bg-[#20b6a9]" />
                            <span className="text-sm font-medium text-[#20b6a9]">
                                Student Freelancing Platform
                            </span>
                        </div>

                        <h1 className={`text-[clamp(3.4rem,7.5vw,7rem)] font-black uppercase leading-[0.92] tracking-[-0.055em] ${theme.heading}`}>
                            Talent Meets
                        </h1>

                        <h2 className="mt-3 font-serif text-[clamp(3.7rem,8vw,7.3rem)] italic leading-[0.95] tracking-[-0.045em] text-[#20b6a9]">
                            Opportunity.
                        </h2>

                        <p className={`mt-6 max-w-md text-base leading-relaxed md:text-lg ${theme.muted}`}>
                            Your skills. Your space. Your next opportunity.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <a
                                href="/register"
                                className="inline-flex items-center gap-3 rounded-full bg-[#20b6a9] px-8 py-4 font-bold text-white shadow-lg shadow-[#20b6a9]/20 transition hover:-translate-y-1 hover:bg-[#159b90]"
                            >
                                Get Started
                                <ArrowRight size={19} />
                            </a>

                            <a
                                href="#services"
                                className={`inline-flex items-center rounded-full border px-7 py-4 font-semibold transition hover:border-[#20b6a9] hover:text-[#20b6a9] ${theme.glass}`}
                            >
                                Explore Projects
                            </a>
                        </div>
                    </div>

                    {/* PROJECT IMAGE PLACEHOLDER */}
                    <div className="mx-auto w-full max-w-[390px]">
                        <div className={`rounded-3xl border p-3 backdrop-blur-xl ${theme.glass}`}>
                            <div className={`flex aspect-[4/3] flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center ${theme.placeholder}`}>
                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#20b6a9]/15 text-[#20b6a9]">
                                    <ArrowUpRight size={30} />
                                </div>

                                <h3 className={`text-base font-bold ${theme.heading}`}>
                                    Student Projects
                                </h3>

                                <p className={`mt-2 max-w-xs text-xs leading-5 ${theme.muted}`}>
                                    Websites, apps, designs, and creative works.
                                </p>

                                <span className="mt-5 rounded-full border border-[#20b6a9]/30 px-4 py-2 text-[9px] font-semibold tracking-widest text-[#20b6a9]">
                                    IMAGE PLACEHOLDER
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SCROLL INDICATOR */}
                <a
                    href="#services"
                    className={`absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.15em] transition hover:text-[#20b6a9] ${theme.muted}`}
                >
                    SCROLL
                    <ChevronDown className="animate-bounce" size={21} />
                </a>
            </section>

            {/* FEATURED PROJECTS / EXPLORE */}
            <section id="services" className="px-6 py-20 md:px-12">
                <div className="mx-auto max-w-[1400px]">

                    <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
                        <div>
                            <p className="text-xs font-bold tracking-[0.2em] text-[#20b6a9]">
                                EXPLORE OPPORTUNITIES
                            </p>

                            <h2 className={`mt-3 text-3xl font-bold md:text-4xl ${theme.heading}`}>
                                Small starting points.
                                <br />
                                <span className="font-serif font-normal italic text-[#20b6a9]">
                                    Big possibilities.
                                </span>
                            </h2>

                            <p className={`mt-3 text-sm ${theme.muted}`}>
                                Discover projects created by student talent.
                            </p>
                        </div>

                        <a
                            href="/register"
                            className="inline-flex items-center gap-2 rounded-full bg-[#20b6a9] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#159b90]"
                        >
                            View all services
                            <ArrowUpRight size={17} />
                        </a>
                    </div>

                    {/* FEATURED PROJECT CARDS */}
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {projects.map((project) => (
                            <article
                                key={project.title}
                                className={`group overflow-hidden rounded-3xl border transition duration-300 hover:-translate-y-1 hover:shadow-xl ${theme.projectCard}`}
                            >
                                {/* LANDSCAPE PROJECT IMAGE PLACEHOLDER */}
                                <div className={`relative aspect-[4/3] overflow-hidden p-3 ${theme.projectImage}`}>

                                    <div className="absolute left-5 top-5 z-10">
                                        <span className={`rounded-full border px-4 py-2 text-xs font-semibold shadow-sm ${theme.projectBadge}`}>
                                            {project.category}
                                        </span>
                                    </div>

                                    <div className="absolute right-5 top-5 z-10">
                                        <span className={`inline-flex items-center gap-1 rounded-full border px-4 py-2 text-xs font-semibold shadow-sm ${theme.featuredBadge}`}>
                                            <Star size={13} fill="currentColor" />
                                            Featured
                                        </span>
                                    </div>

                                    <div className="flex h-full w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-gradient-to-br from-[#e8eeee] to-[#d8e1e2]">
                                        <div className="text-center text-slate-500">
                                            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/80 text-[#159b90] shadow-sm">
                                                <ArrowUpRight size={28} />
                                            </div>

                                            <p className="text-sm font-bold text-slate-600">
                                                {project.placeholder}
                                            </p>

                                            <p className="mt-1 text-[10px] text-slate-400">
                                                LANDSCAPE PHOTO AREA
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* PROJECT DETAILS */}
                                <div className="p-6">
                                    <div className="flex items-start justify-between gap-3">
                                        <h3 className={`text-lg font-bold leading-7 ${theme.projectTitle}`}>
                                            {project.title}
                                        </h3>

                                        <span className={`flex shrink-0 items-center gap-1.5 pt-1 text-sm ${theme.projectMeta}`}>
                                            <CalendarDays size={16} />
                                            {project.year}
                                        </span>
                                    </div>

                                    <p className={`mt-4 min-h-[48px] text-sm leading-6 ${theme.projectDescription}`}>
                                        {project.description}
                                    </p>

                                    <a
                                        href="/register"
                                        className={`mt-5 inline-flex items-center gap-2 text-sm font-semibold transition hover:gap-3 ${theme.projectLink}`}
                                    >
                                        View Gallery
                                        <ExternalLink size={16} />
                                    </a>
                                </div>
                            </article>
                        ))}
                    </div>

                    {/* VIEW ALL PROJECTS */}
                    <div className="mt-12 flex justify-center">
                        <a
                            href="/register"
                            className={`inline-flex items-center gap-3 rounded-full border px-8 py-4 font-semibold transition hover:border-[#20b6a9] hover:text-[#20b6a9] ${theme.glass}`}
                        >
                            View All Projects
                            <ArrowRight size={19} />
                        </a>
                    </div>

                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className={`border-y px-6 py-20 md:px-12 ${theme.secondary} ${theme.footer}`} id="how-it-works">
                <div className="mx-auto max-w-[1200px]">

                    <div className="text-center">
                        <p className="text-xs font-bold tracking-[0.2em] text-[#20b6a9]">
                            SIMPLE STEPS
                        </p>

                        <h2 className={`mt-3 text-3xl font-bold md:text-4xl ${theme.heading}`}>
                            One account. Many possibilities.
                        </h2>

                        <p className={`mt-3 text-sm ${theme.muted}`}>
                            Find opportunities. Share your skills. Grow together.
                        </p>
                    </div>

                    <div className="mt-14 grid gap-8 md:grid-cols-3">
                        {steps.map((step) => {
                            const Icon = step.icon;

                            return (
                                <div key={step.number} className={`rounded-2xl border p-7 backdrop-blur-xl transition hover:border-[#20b6a9]/50 ${theme.card}`}>
                                    <div className="flex items-center justify-between">
                                        <span className="text-4xl font-light text-[#20b6a9]">
                                            {step.number}
                                        </span>
                                        <Icon size={23} className="text-[#20b6a9]" />
                                    </div>

                                    <h3 className={`mt-7 text-lg font-bold ${theme.heading}`}>
                                        {step.title}
                                    </h3>

                                    <p className={`mt-3 text-sm leading-6 ${theme.muted}`}>
                                        {step.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* TESTIMONIAL */}
            <section id="about" className="px-6 py-20 md:px-12">
                <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-10 md:flex-row">

                    <div className={`flex aspect-square w-full max-w-[230px] shrink-0 items-center justify-center rounded-3xl border ${theme.placeholder}`}>
                        <div className="text-center">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#20b6a9]/15 text-2xl font-bold text-[#20b6a9]">
                                MP
                            </div>
                            <p className={`mt-4 text-xs ${theme.muted}`}>
                                Student photo placeholder
                            </p>
                        </div>
                    </div>

                    <div>
                        <p className="text-xs font-bold tracking-[0.2em] text-[#20b6a9]">
                            REAL STUDENTS. REAL MOMENTUM.
                        </p>

                        <blockquote className={`mt-5 text-2xl leading-relaxed md:text-3xl ${theme.heading}`}>
                            “My first client was a student with a big idea.
                            Now I have a portfolio I'm proud to share.”
                        </blockquote>

                        <div className="mt-6">
                            <p className="text-sm font-bold">Maya Patel</p>
                            <p className="mt-1 text-xs text-[#20b6a9]">
                                Visual Design Student
                            </p>
                        </div>
                    </div>
                </div>

                {/* CTA */}
                <div className={`mx-auto mt-20 flex max-w-[1200px] flex-col justify-between gap-7 rounded-3xl border p-8 backdrop-blur-2xl md:flex-row md:items-center md:p-12 ${theme.glass}`}>
                    <div>
                        <p className="text-xs font-bold tracking-[0.2em] text-[#20b6a9]">
                            YOUR NEXT CHAPTER STARTS HERE
                        </p>

                        <h2 className={`mt-3 text-3xl font-bold ${theme.heading}`}>
                            Put your skills to work.
                        </h2>

                        <p className={`mt-3 text-sm ${theme.muted}`}>
                            Find your people. Build your portfolio.
                        </p>
                    </div>

                    <a href="/register" className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-[#20b6a9] px-7 py-4 font-bold text-white transition hover:bg-[#159b90]">
                        Create your account
                        <ArrowRight size={19} />
                    </a>
                </div>
            </section>

            {/* FOOTER */}
            <footer className={`border-t px-6 py-10 md:px-12 ${theme.footer}`}>
                <div className="mx-auto max-w-[1200px]">

                    <div className="flex flex-col justify-between gap-8 md:flex-row">
                        <div>
                            <a href="/" className="text-2xl font-extrabold">
                                SkillSpace<span className="text-[#20b6a9]">.</span>
                            </a>

                            <p className={`mt-3 text-sm ${theme.muted}`}>
                                Big potential. Right here on campus.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
                            <div className="space-y-3">
                                <p className="font-bold text-[#20b6a9]">Discover</p>
                                <a href="#services" className={`block ${theme.muted}`}>Explore services</a>
                                <a href="#services" className={`block ${theme.muted}`}>Find talent</a>
                                <a href="#services" className={`block ${theme.muted}`}>Browse projects</a>
                            </div>

                            <div className="space-y-3">
                                <p className="font-bold text-[#20b6a9]">Community</p>
                                <a href="#how-it-works" className={`block ${theme.muted}`}>How it works</a>
                                <a href="#about" className={`block ${theme.muted}`}>About SkillSpace</a>
                                <a href="#about" className={`block ${theme.muted}`}>Help center</a>
                            </div>

                            <div className="space-y-3">
                                <p className="font-bold text-[#20b6a9]">Stay connected</p>
                                <a href="#about" className={`block ${theme.muted}`}>Instagram ↗</a>
                                <a href="#about" className={`block ${theme.muted}`}>LinkedIn ↗</a>
                                <a href="mailto:hello@skillspace.co" className={`block ${theme.muted}`}>Email us</a>
                            </div>
                        </div>
                    </div>

                    <div className={`mt-10 flex flex-wrap justify-between gap-4 border-t pt-6 text-xs ${theme.footer} ${theme.muted}`}>
                        <p>© 2026 SkillSpace. All rights reserved.</p>

                        <div className="flex gap-5">
                            <a href="#about">Privacy policy</a>
                            <a href="#about">Terms of service</a>
                        </div>
                    </div>
                </div>
            </footer>

        </main>
    );
}
