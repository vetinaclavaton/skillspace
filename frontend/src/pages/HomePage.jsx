
import {
    ArrowUpRight,
    UserRoundPlus,
    ScanSearch,
    Handshake,
    ArrowRight,
    Menu
} from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Make yourself at home",
        description: "Create your profile, add your skills, and let the community get to know you.",
        icon: UserRoundPlus
    },
    {
        number: "02",
        title: "Find your next connection",
        description: "Explore services, discover a project, or offer something only you can do.",
        icon: ScanSearch
    },
    {
        number: "03",
        title: "Make great things together",
        description: "Connect, agree on the details, and turn a small hello into work you're proud of.",
        icon: Handshake
    }
];

export default function HomePage() {
    return (
        <main className="min-h-screen bg-[#101d3e] text-white">

            {/* NAVBAR */}
            <header className="border-b border-white/40">
                <nav className="mx-auto flex min-h-[56px] max-w-[1400px] items-center justify-between px-6 md:px-14">

                    <a href="/" className="text-lg font-extrabold tracking-tight text-[#ffdc00]">
                        ‹ SkillSpace ›
                    </a>

                    <div className="hidden items-center gap-1 rounded-full bg-[#85899b] p-1 text-[11px] text-[#17203a] md:flex">
                        <a href="#home" className="rounded-full bg-[#6488ed] px-5 py-2 text-white">
                            Home
                        </a>
                        <a href="#services" className="rounded-full px-5 py-2 hover:bg-white/20">
                            Explore
                        </a>
                        <a href="#how-it-works" className="rounded-full px-5 py-2 hover:bg-white/20">
                            How It Works
                        </a>
                        <a href="#about" className="rounded-full px-5 py-2 hover:bg-white/20">
                            About
                        </a>
                    </div>

                    <div className="hidden items-center gap-5 text-[11px] font-semibold md:flex">
                        <a href="/login" className="hover:text-[#ffdc00]">
                            Login
                        </a>

                        <a href="/register" className="rounded-md bg-[#6488ed] px-4 py-3 text-white hover:bg-blue-500">
                            Join SkillSpace
                        </a>
                    </div>

                    <button className="md:hidden" aria-label="Open menu">
                        <Menu size={23} />
                    </button>
                </nav>
            </header>

            {/* HERO SECTION */}
            <section id="home" className="px-6 pb-12 pt-16 md:px-10 md:pb-16 md:pt-20">

                <div className="mx-auto grid max-w-[1120px] items-center gap-10 lg:grid-cols-[1.2fr_0.9fr]">

                    {/* LEFT SIDE: HEADLINE */}
                    <div>
                        <p className="text-xs font-bold tracking-[0.12em] text-[#6488ed]">
                            YOUR CAMPUS AND YOUR NEXT OPPORTUNITY.
                        </p>

                        <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl">
                            Great Work Starts
                            <br />
                            With{" "}
                            <span className="font-serif font-normal italic text-[#ffdc00]">
                                student talent.
                            </span>
                        </h1>

                        <p className="mt-5 max-w-lg text-sm leading-6 text-slate-300 md:text-base">
                            Explore what students are creating. Meet your next
                            collaborator. Find the project that moves you forward.
                        </p>

                        <div className="mt-7 flex flex-wrap gap-3">
                            <a
                                href="/register"
                                className="rounded-md bg-[#ffdc00] px-5 py-3 text-[11px] font-bold text-[#101d3e] transition hover:bg-yellow-300"
                            >
                                Explore Student Work
                            </a>

                            <a
                                href="#services"
                                className="rounded-md bg-[#303d60] px-5 py-3 text-[11px] font-semibold text-white transition hover:bg-[#40517b]"
                            >
                                Find Open Projects
                            </a>
                        </div>
                    </div>

                    {/* RIGHT SIDE: LARGE PROJECT IMAGE PLACEHOLDER */}
                    <div className="rounded-xl border border-white/30 bg-white/10 p-4 shadow-xl">
                        <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-lg border border-dashed border-white/30 bg-[#17294b] p-6 text-center">

                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#6488ed]/20 text-3xl">
                                ✦
                            </div>

                            <p className="text-sm font-bold text-white">
                                Projects & Creative Works
                            </p>

                            <p className="mt-2 max-w-xs text-xs leading-5 text-slate-400">
                                Your featured project image will appear here.
                            </p>

                            <span className="mt-4 rounded-full border border-white/20 px-4 py-2 text-[10px] text-slate-300">
                                IMAGE PLACEHOLDER
                            </span>

                        </div>
                    </div>

                </div>

                {/* FEATURED SERVICES PANEL */}
                <div
                    id="services"
                    className="mx-auto mt-20 max-w-[1120px] rounded-xl border border-white/35 bg-white/[0.10] p-6 shadow-lg md:p-8"
                >

                    <div className="flex flex-wrap items-center justify-between gap-4">

                        <div>
                            <h2 className="text-xl font-bold md:text-2xl">
                                Small starting points. Big possibilities.
                            </h2>

                            <p className="mt-1 text-[11px] text-slate-300">
                                Standout services from students who love what they do.
                            </p>
                        </div>

                        <a
                            href="/register"
                            className="inline-flex items-center gap-2 rounded-md bg-[#ffdc00] px-4 py-3 text-[11px] font-bold text-[#101d3e]"
                        >
                            <ArrowUpRight size={14} />
                            View all services
                        </a>

                    </div>

                    {/* SMALL SERVICE IMAGE PLACEHOLDER */}
                    <div className="mt-5 max-w-[330px] rounded-lg border border-white/30 bg-white/10 p-3">

                        <div className="flex min-h-[210px] flex-col justify-between rounded bg-white p-4 text-[#202536]">

                            <div>
                                <p className="text-[7px] font-bold text-[#e2bd00]">
                                    SKILLSPACE SERVICES
                                </p>

                                <h3 className="mt-4 text-lg font-bold leading-tight">
                                    Good ideas.
                                    <br />
                                    Great experiences.
                                </h3>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="h-7 rounded-sm bg-[#c1d0f4]" />
                                <div className="h-7 rounded-sm bg-[#e4eaf8]" />
                            </div>

                            <p className="mt-3 text-[9px] text-slate-400">
                                SERVICE IMAGE PLACEHOLDER
                            </p>

                        </div>
                    </div>

                </div>
            </section>

            {/* HOW IT WORKS */}
            <section id="how-it-works" className="bg-[#f7f8fc] px-6 py-14 text-[#202431] md:py-16">

                <div className="mx-auto max-w-[1250px]">

                    <div className="text-center">
                        <p className="text-[8px] font-bold text-[#6488ed]">
                            LESS FRICTION. MORE DOING.
                        </p>

                        <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                            One account. So many possibilities.
                        </h2>

                        <p className="mt-2 text-[11px] text-slate-500">
                            Hire a helping hand today. Share your own skills tomorrow.
                        </p>
                    </div>

                    <div className="mt-10 grid gap-9 md:grid-cols-3 md:gap-10">

                        {steps.map((step) => {
                            const Icon = step.icon;

                            return (
                                <div key={step.number}>

                                    <div className="flex items-center justify-between">
                                        <span className="text-3xl font-normal text-[#6488ed]">
                                            {step.number}
                                        </span>

                                        <Icon size={18} className="text-[#6488ed]" />
                                    </div>

                                    <h3 className="mt-3 text-sm font-bold">
                                        {step.title}
                                    </h3>

                                    <p className="mt-3 text-[11px] leading-6 text-slate-500">
                                        {step.description}
                                    </p>

                                </div>
                            );
                        })}

                    </div>
                </div>
            </section>

            {/* TESTIMONIAL SECTION */}
            <section className="px-6 py-16 md:py-20">

                <div className="mx-auto flex max-w-[1120px] flex-col items-center gap-8 md:flex-row md:gap-12">

                    {/* TESTIMONIAL PHOTO PLACEHOLDER */}
                    <div className="flex aspect-square w-full max-w-[200px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-[#263858]">

                        <div className="text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#6488ed] text-xl font-bold">
                                MP
                            </div>

                            <p className="mt-3 text-xs text-slate-300">
                                Student photo placeholder
                            </p>
                        </div>

                    </div>

                    <div className="max-w-2xl">

                        <p className="text-[9px] font-bold text-[#ffdc00]">
                            REAL STUDENTS. REAL MOMENTUM.
                        </p>

                        <blockquote className="mt-4 text-xl leading-relaxed md:text-2xl">
                            “My first client was a student with a big idea.
                            Three projects later, I have a portfolio I'm
                            actually proud to share.”
                        </blockquote>

                        <div className="mt-5 flex items-center gap-3">

                            <div className="h-9 w-9 rounded-full bg-[#d9dce4]" />

                            <div>
                                <p className="text-[10px] font-bold">
                                    Maya Patel
                                </p>

                                <p className="mt-1 text-[9px] text-[#ffdc00]">
                                    Visual Design student · Parsons
                                </p>
                            </div>

                        </div>
                    </div>
                </div>

                {/* CTA PANEL */}
                <div className="mx-auto mt-16 flex max-w-[1120px] flex-col justify-between gap-6 rounded-xl border border-white/35 bg-white/[0.10] p-8 md:flex-row md:items-center md:p-10">

                    <div>
                        <h2 className="text-xl font-bold md:text-2xl">
                            Your next chapter starts with a skill.
                        </h2>

                        <p className="mt-2 text-[11px] text-slate-300">
                            Find your people. Build your portfolio. Make your potential count.
                        </p>
                    </div>

                    <a
                        href="/register"
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#ffdc00] px-4 py-3 text-[11px] font-bold text-[#101d3e]"
                    >
                        <ArrowRight size={14} />
                        Create your free account
                    </a>

                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-white/40 px-6 py-8">

                <div className="mx-auto max-w-[1250px]">

                    <div className="flex flex-col justify-between gap-8 md:flex-row">

                        <div>
                            <a href="/" className="text-lg font-extrabold text-[#ffdc00]">
                                ‹ SkillSpace ›
                            </a>

                            <p className="mt-3 text-[10px] text-slate-300">
                                Big potential. Right here on campus.
                            </p>
                        </div>

                        <div className="grid grid-cols-3 gap-8 text-[9px]">

                            <div className="space-y-3">
                                <p className="font-bold text-[#ffdc00]">Discover</p>
                                <a href="#services" className="block text-slate-300">Explore services</a>
                                <a href="#services" className="block text-slate-300">Find talent</a>
                                <a href="#services" className="block text-slate-300">Browse projects</a>
                            </div>

                            <div className="space-y-3">
                                <p className="font-bold text-[#ffdc00]">Community</p>
                                <a href="#how-it-works" className="block text-slate-300">How it works</a>
                                <a href="#about" className="block text-slate-300">About SkillSpace</a>
                                <a href="#about" className="block text-slate-300">Help center</a>
                            </div>

                            <div className="space-y-3">
                                <p className="font-bold text-[#ffdc00]">Stay connected</p>
                                <a href="#about" className="block text-slate-300">Instagram ↗</a>
                                <a href="#about" className="block text-slate-300">LinkedIn ↗</a>
                                <a href="mailto:hello@skillspace.co" className="block text-slate-300">hello@skillspace.co</a>
                            </div>

                        </div>
                    </div>

                    <div className="mt-10 flex flex-wrap justify-between gap-4 text-[9px] text-[#ffdc00]">

                        <p>
                            © 2026 SkillSpace. Made for what comes next.
                        </p>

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
