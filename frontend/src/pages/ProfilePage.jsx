
import { useSearchParams } from "react-router-dom";
import {
    UserRound,
    BadgeCheck,
    BriefcaseBusiness,
    Clock3,
    Globe,
    CalendarDays,
    GraduationCap,
    Plus,
    ImagePlus,
    Pencil
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();

    const isPortfolio = searchParams.get("tab") === "portfolio";

    const fullName =
        user?.full_name ||
        user?.fullName ||
        user?.name ||
        user?.email?.split("@")[0] ||
        "Your name";

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-[1450px]">

                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <h1 className="text-3xl font-bold">
                        {isPortfolio ? "My Portfolio" : "My profile"}
                    </h1>

                    <button className="flex items-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#159b90]">
                        <Pencil size={17} />
                        Edit profile
                    </button>
                </div>

                {/* PROFILE HEADER */}
                <section className="mb-7 flex flex-wrap items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.055] p-6">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-dashed border-[#20b6a9]/50 bg-[#20b6a9]/10 text-[#20b6a9]">
                        <UserRound size={42} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-2xl font-bold">{fullName}</h2>
                            <BadgeCheck size={20} className="text-[#20b6a9]" />
                        </div>

                        <p className="mt-2 text-sm text-slate-400">
                            Add a short introduction about yourself.
                        </p>

                        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
                            <span className="flex items-center gap-2">
                                <GraduationCap size={16} />
                                Your school
                            </span>
                            <span className="flex items-center gap-2">
                                <Globe size={16} />
                                Your location
                            </span>
                            <span className="flex items-center gap-2">
                                <BriefcaseBusiness size={16} />
                                SkillSpace member
                            </span>
                        </div>

                        <p className="mt-3 break-all text-xs text-slate-500">
                            {user?.email || ""}
                        </p>
                    </div>

                    <span className="rounded-lg bg-[#20b6a9]/10 px-3 py-2 text-xs font-medium text-[#20b6a9]">
                        Complete your profile
                    </span>
                </section>

                {/* PROFILE TABS */}
                <div className="mb-7 flex gap-7 border-b border-white/10">
                    <a
                        href="/profile"
                        className={`border-b-2 pb-3 text-sm transition ${
                            !isPortfolio
                                ? "border-[#20b6a9] font-semibold text-[#20b6a9]"
                                : "border-transparent text-slate-400 hover:text-white"
                        }`}
                    >
                        Overview
                    </a>

                    <a
                        href="/services"
                        className="border-b-2 border-transparent pb-3 text-sm text-slate-400 transition hover:text-[#20b6a9]"
                    >
                        Services
                    </a>

                    <a
                        href="/profile?tab=portfolio"
                        className={`border-b-2 pb-3 text-sm transition ${
                            isPortfolio
                                ? "border-[#20b6a9] font-semibold text-[#20b6a9]"
                                : "border-transparent text-slate-400 hover:text-white"
                        }`}
                    >
                        Portfolio
                    </a>

                    <button className="border-b-2 border-transparent pb-3 text-sm text-slate-400 transition hover:text-[#20b6a9]">
                        Experience
                    </button>
                </div>

                {isPortfolio ? (
                    <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-6">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">Selected work</h2>
                            <button className="flex items-center gap-2 text-sm font-semibold text-[#20b6a9] hover:text-[#65d8ce]">
                                <Plus size={17} />
                                Add project
                            </button>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] transition hover:-translate-y-1 hover:border-[#20b6a9]/40"
                                >
                                    <div className="flex aspect-[16/10] flex-col items-center justify-center bg-[#172629] text-slate-500">
                                        <ImagePlus size={32} className="text-[#20b6a9]" />
                                        <p className="mt-2 text-xs">Project image placeholder</p>
                                    </div>
                                    <div className="p-4">
                                        <p className="font-semibold">Project title</p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Add a short project description.
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-[290px_1fr]">

                        <div className="space-y-6">
                            <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-6">
                                <h2 className="mb-5 font-semibold">At a glance</h2>

                                <div className="space-y-4 text-sm text-slate-400">
                                    <p className="flex items-center gap-3">
                                        <BriefcaseBusiness size={18} className="text-[#20b6a9]" />
                                        0 projects completed
                                    </p>
                                    <p className="flex items-center gap-3">
                                        <Clock3 size={18} className="text-[#20b6a9]" />
                                        Response time not available
                                    </p>
                                    <p className="flex items-center gap-3">
                                        <Globe size={18} className="text-[#20b6a9]" />
                                        Add your languages
                                    </p>
                                    <p className="flex items-center gap-3">
                                        <CalendarDays size={18} className="text-[#20b6a9]" />
                                        SkillSpace member
                                    </p>
                                </div>
                            </section>

                            <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-6">
                                <h2 className="mb-5 font-semibold">Education</h2>
                                <GraduationCap size={27} className="mb-4 text-[#20b6a9]" />
                                <p className="text-sm font-semibold">Add your school</p>
                                <p className="mt-2 text-xs text-slate-400">
                                    Your course and year level can appear here.
                                </p>
                            </section>
                        </div>

                        <div className="space-y-6">
                            <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-6">
                                <h2 className="mb-5 font-semibold">About me</h2>
                                <p className="text-sm leading-7 text-slate-400">
                                    Tell the SkillSpace community about your interests,
                                    skills, and the work you enjoy doing.
                                </p>
                                <button className="mt-5 text-sm font-semibold text-[#20b6a9] transition hover:text-[#65d8ce]">
                                    Write your introduction +
                                </button>

                                <div className="my-6 border-t border-white/10" />

                                <h3 className="text-sm font-semibold">Skills</h3>
                                <p className="mt-3 text-sm text-slate-400">
                                    Your skills will appear here once added.
                                </p>
                                <button className="mt-4 text-sm font-semibold text-[#20b6a9] hover:text-[#65d8ce]">
                                    + Add skills
                                </button>
                            </section>

                            <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-6">
                                <h2 className="mb-5 font-semibold">Selected work</h2>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    {[1, 2, 3].map((item) => (
                                        <div
                                            key={item}
                                            className="flex aspect-[16/10] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#172629] text-slate-500"
                                        >
                                            <ImagePlus size={26} className="text-[#20b6a9]" />
                                            <p className="mt-2 text-xs">Image placeholder</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
