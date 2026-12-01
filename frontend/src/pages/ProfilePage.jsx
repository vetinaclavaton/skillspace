
import { useEffect, useState } from "react";
import {
    UserRound,
    Pencil,
    GraduationCap,
    BriefcaseBusiness,
    Clock3,
    Globe,
    Mail,
    Phone,
    Save,
    X,
    ImagePlus,
    FolderOpen
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const emptyProfile = {
    full_name: "",
    email: "",
    bio: "",
    educational_background: "",
    skills: "",
    experience: "",
    profile_image: "",
    phone: ""
};

function InfoCard({ title, children, className = "" }) {
    return (
        <section
            className={`rounded-2xl border border-white/10 bg-white/[0.055] p-6 shadow-sm transition-colors duration-200 hover:border-[#20b6a9]/30 ${className}`}
        >
            <h2 className="mb-5 text-lg font-bold">{title}</h2>
            {children}
        </section>
    );
}

function Detail({ icon: Icon, children }) {
    return (
        <div className="flex items-center gap-3 text-sm text-slate-400">
            <Icon size={17} className="shrink-0 text-[#20b6a9]" />
            <span>{children}</span>
        </div>
    );
}

export default function ProfilePage() {
    const { user, updateUser } = useAuth();

    const [profile, setProfile] = useState(emptyProfile);
    const [form, setForm] = useState(emptyProfile);

    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [activeTab, setActiveTab] = useState("Overview");

    // LOAD PROFILE
    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/profile/me");

            const data = {
                ...emptyProfile,
                ...response.data.profile
            };

            setProfile(data);
            setForm(data);

        } catch (err) {
            console.error("Load profile error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your profile. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // HANDLE FORM INPUTS
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // OPEN EDITOR
    const openEditor = () => {
        setForm({ ...profile });
        setError("");
        setSuccess("");
        setEditing(true);
    };

    // CANCEL EDITING
    const cancelEditor = () => {
        setForm({ ...profile });
        setEditing(false);
        setError("");
        setSuccess("");
    };

    // SAVE PROFILE
    const handleSave = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.full_name.trim()) {
            setError("Please enter your full name.");
            return;
        }

        try {
            setSaving(true);

            const response = await api.put("/profile/me", {
                full_name: form.full_name.trim(),
                bio: form.bio,
                educational_background: form.educational_background,
                skills: form.skills,
                experience: form.experience,
                profile_image: form.profile_image,
                phone: form.phone
            });

            const updatedProfile = {
                ...emptyProfile,
                ...response.data.profile
            };

            // Update profile page
            setProfile(updatedProfile);
            setForm(updatedProfile);

            // Update name and email across the application
            updateUser({
                full_name: updatedProfile.full_name,
                email: updatedProfile.email
            });

            setEditing(false);

            setSuccess(
                "Your profile has been updated successfully."
            );

        } catch (err) {
            console.error("Save profile error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save your changes. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // DISPLAY NAME
    const displayName =
        profile.full_name ||
        user?.full_name ||
        user?.name ||
        user?.email?.split("@")[0] ||
        "Your name";

    // CONVERT SKILLS INTO LIST
    const skillList = (profile.skills || "")
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

    const tabs = [
        "Overview",
        "Services",
        "Portfolio",
        "Experience"
    ];

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-[1500px]">

                {/* PAGE HEADING */}
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <h1 className="text-3xl font-bold sm:text-4xl">
                        My profile
                    </h1>

                    {!editing && (
                        <button
                            type="button"
                            onClick={openEditor}
                            className="flex items-center gap-2 rounded-xl bg-[#20b6a9] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#159b90]"
                        >
                            <Pencil size={17} />
                            Edit profile
                        </button>
                    )}
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                    <div
                        role="alert"
                        className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
                    >
                        {error}
                    </div>
                )}

                {/* SUCCESS MESSAGE */}
                {success && (
                    <div
                        role="status"
                        className="mb-5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600"
                    >
                        {success}
                    </div>
                )}

                {/* LOADING */}
                {loading ? (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-10 text-center text-slate-400">
                        Loading your profile...
                    </div>
                ) : (
                    <>
                        {/* PROFILE HEADER */}
                        <section className="mb-7 flex flex-wrap items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.055] p-6 sm:p-8">

                            {profile.profile_image ? (
                                <img
                                    src={profile.profile_image}
                                    alt="Profile"
                                    className="h-24 w-24 rounded-full border border-[#20b6a9]/30 object-cover"
                                />
                            ) : (
                                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-dashed border-[#20b6a9]/40 bg-[#20b6a9]/10 text-[#20b6a9]">
                                    <UserRound size={42} />
                                </div>
                            )}

                            <div className="min-w-0 flex-1">
                                <h2 className="text-2xl font-bold">
                                    {displayName}
                                </h2>

                                <p className="mt-2 text-sm text-slate-400">
                                    {profile.bio ||
                                        "Add a short introduction about yourself."}
                                </p>

                                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                                    <Detail icon={GraduationCap}>
                                        {profile.educational_background ||
                                            "Your school"}
                                    </Detail>

                                    <Detail icon={BriefcaseBusiness}>
                                        {profile.experience ||
                                            "New member"}
                                    </Detail>

                                    <Detail icon={Mail}>
                                        {profile.email ||
                                            user?.email ||
                                            "No email"}
                                    </Detail>
                                </div>
                            </div>

                            {!profile.bio && (
                                <span className="rounded-lg bg-[#20b6a9]/10 px-3 py-2 text-xs font-semibold text-[#20b6a9]">
                                    Complete your profile
                                </span>
                            )}
                        </section>

                        {/* EDIT PROFILE FORM */}
                        {editing && (
                            <section className="mb-7 rounded-2xl border border-[#20b6a9]/30 bg-white/[0.055] p-6 sm:p-8">

                                <div className="mb-6 flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-bold">
                                            Edit profile
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-400">
                                            Update your personal information.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={cancelEditor}
                                        disabled={saving}
                                        className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-[#20b6a9]"
                                        aria-label="Close editor"
                                    >
                                        <X size={21} />
                                    </button>
                                </div>

                                <form
                                    onSubmit={handleSave}
                                    className="space-y-5"
                                >
                                    <div className="grid gap-5 sm:grid-cols-2">

                                        {/* FULL NAME */}
                                        <div>
                                            <label
                                                htmlFor="full_name"
                                                className="mb-2 block text-sm font-semibold"
                                            >
                                                Full name *
                                            </label>

                                            <input
                                                id="full_name"
                                                name="full_name"
                                                value={form.full_name}
                                                onChange={handleChange}
                                                required
                                                maxLength={150}
                                                placeholder="Your full name"
                                                className="w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none transition focus:border-[#20b6a9]"
                                            />
                                        </div>

                                        {/* PHONE */}
                                        <div>
                                            <label
                                                htmlFor="phone"
                                                className="mb-2 block text-sm font-semibold"
                                            >
                                                Phone number
                                            </label>

                                            <input
                                                id="phone"
                                                name="phone"
                                                value={form.phone || ""}
                                                onChange={handleChange}
                                                maxLength={30}
                                                placeholder="Your phone number"
                                                className="w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none transition focus:border-[#20b6a9]"
                                            />
                                        </div>
                                    </div>

                                    {/* BIO */}
                                    <div>
                                        <label
                                            htmlFor="bio"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            Short introduction
                                        </label>

                                        <textarea
                                            id="bio"
                                            name="bio"
                                            value={form.bio || ""}
                                            onChange={handleChange}
                                            rows={3}
                                            placeholder="Tell people about yourself..."
                                            className="w-full resize-y rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none transition focus:border-[#20b6a9]"
                                        />
                                    </div>

                                    {/* EDUCATION */}
                                    <div>
                                        <label
                                            htmlFor="educational_background"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            Education / School
                                        </label>

                                        <input
                                            id="educational_background"
                                            name="educational_background"
                                            value={form.educational_background || ""}
                                            onChange={handleChange}
                                            placeholder="e.g. BS Information Technology"
                                            className="w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none transition focus:border-[#20b6a9]"
                                        />
                                    </div>

                                    {/* SKILLS */}
                                    <div>
                                        <label
                                            htmlFor="skills"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            Skills
                                        </label>

                                        <input
                                            id="skills"
                                            name="skills"
                                            value={form.skills || ""}
                                            onChange={handleChange}
                                            placeholder="e.g. Graphic Design, React, Writing"
                                            className="w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none transition focus:border-[#20b6a9]"
                                        />

                                        <p className="mt-2 text-xs text-slate-400">
                                            Separate each skill with a comma.
                                        </p>
                                    </div>

                                    {/* EXPERIENCE */}
                                    <div>
                                        <label
                                            htmlFor="experience"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            Experience
                                        </label>

                                        <textarea
                                            id="experience"
                                            name="experience"
                                            value={form.experience || ""}
                                            onChange={handleChange}
                                            rows={3}
                                            placeholder="Describe your experience..."
                                            className="w-full resize-y rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none transition focus:border-[#20b6a9]"
                                        />
                                    </div>

                                    {/* PROFILE IMAGE */}
                                    <div>
                                        <label
                                            htmlFor="profile_image"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            Profile image URL
                                        </label>

                                        <input
                                            id="profile_image"
                                            name="profile_image"
                                            type="url"
                                            value={form.profile_image || ""}
                                            onChange={handleChange}
                                            placeholder="https://example.com/photo.jpg"
                                            className="w-full rounded-xl border border-white/15 bg-[#101a1d] px-4 py-3 text-sm text-white outline-none transition focus:border-[#20b6a9]"
                                        />

                                        <p className="mt-2 text-xs text-slate-400">
                                            Paste a direct image URL.
                                        </p>
                                    </div>

                                    {/* FORM BUTTONS */}
                                    <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-5">

                                        <button
                                            type="button"
                                            onClick={cancelEditor}
                                            disabled={saving}
                                            className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold transition hover:bg-white/10 disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="flex items-center gap-2 rounded-xl bg-[#20b6a9] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#159b90] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Save size={17} />
                                            {saving
                                                ? "Saving..."
                                                : "Save changes"}
                                        </button>
                                    </div>
                                </form>
                            </section>
                        )}

                        {/* PROFILE TABS */}
                        <div className="mb-6 flex gap-6 overflow-x-auto border-b border-white/15">
                            {tabs.map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setActiveTab(tab)}
                                    className={`
                                        shrink-0 border-b-2 px-1 pb-3 text-sm font-semibold
                                        transition-colors duration-200
                                        ${
                                            activeTab === tab
                                                ? "border-[#20b6a9] text-[#20b6a9]"
                                                : "border-transparent text-slate-400 hover:text-[#20b6a9]"
                                        }
                                    `}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* OVERVIEW TAB */}
                        {activeTab === "Overview" && (
                            <div className="grid gap-6 lg:grid-cols-[290px_1fr]">

                                <div className="space-y-6">
                                    <InfoCard title="At a glance">
                                        <div className="space-y-4">
                                            <Detail icon={BriefcaseBusiness}>
                                                New SkillSpace member
                                            </Detail>

                                            <Detail icon={Clock3}>
                                                Response time not available
                                            </Detail>

                                            <Detail icon={Globe}>
                                                Add your languages
                                            </Detail>

                                            <Detail icon={GraduationCap}>
                                                {profile.educational_background ||
                                                    "Add your school"}
                                            </Detail>
                                        </div>
                                    </InfoCard>

                                    <InfoCard title="Education">
                                        <div className="flex items-start gap-3">
                                            <GraduationCap
                                                className="text-[#20b6a9]"
                                                size={25}
                                            />

                                            <div>
                                                <p className="font-semibold">
                                                    {profile.educational_background ||
                                                        "Add your school"}
                                                </p>

                                                <p className="mt-1 text-sm text-slate-400">
                                                    Your education will appear here.
                                                </p>
                                            </div>
                                        </div>
                                    </InfoCard>

                                    <InfoCard title="Let's connect">
                                        <div className="space-y-4">
                                            <Detail icon={Mail}>
                                                {profile.email || user?.email}
                                            </Detail>

                                            <Detail icon={Phone}>
                                                {profile.phone ||
                                                    "Add your phone number"}
                                            </Detail>
                                        </div>
                                    </InfoCard>
                                </div>

                                <div className="space-y-6">
                                    <InfoCard title="About me">
                                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-400">
                                            {profile.bio ||
                                                "Tell the SkillSpace community about your interests, skills, and the work you enjoy doing."}
                                        </p>

                                        <div className="mt-6 border-t border-white/10 pt-5">
                                            <h3 className="mb-3 font-semibold">
                                                Skills
                                            </h3>

                                            {skillList.length > 0 ? (
                                                <div className="flex flex-wrap gap-2">
                                                    {skillList.map((skill) => (
                                                        <span
                                                            key={skill}
                                                            className="rounded-lg bg-[#20b6a9]/10 px-3 py-2 text-xs font-medium text-[#20b6a9]"
                                                        >
                                                            {skill}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-400">
                                                    Your skills will appear here once added.
                                                </p>
                                            )}
                                        </div>
                                    </InfoCard>

                                    <InfoCard title="Selected work">
                                        <div className="flex min-h-[150px] flex-col items-center justify-center text-center">
                                            <FolderOpen
                                                size={30}
                                                className="mb-3 text-[#20b6a9]"
                                            />

                                            <p className="font-semibold">
                                                Your portfolio
                                            </p>

                                            <p className="mt-1 text-sm text-slate-400">
                                                Your portfolio items will appear here.
                                            </p>
                                        </div>
                                    </InfoCard>
                                </div>
                            </div>
                        )}

                        {/* SERVICES TAB */}
                        {activeTab === "Services" && (
                            <InfoCard title="My services">
                                <div className="flex min-h-[150px] flex-col items-center justify-center text-center">
                                    <BriefcaseBusiness
                                        size={30}
                                        className="mb-3 text-[#20b6a9]"
                                    />

                                    <p className="font-semibold">
                                        No services displayed yet
                                    </p>

                                    <p className="mt-1 text-sm text-slate-400">
                                        Your published services will appear here.
                                    </p>
                                </div>
                            </InfoCard>
                        )}

                        {/* PORTFOLIO TAB */}
                        {activeTab === "Portfolio" && (
                            <InfoCard title="My portfolio">
                                <div className="flex min-h-[150px] flex-col items-center justify-center text-center">
                                    <ImagePlus
                                        size={30}
                                        className="mb-3 text-[#20b6a9]"
                                    />

                                    <p className="font-semibold">
                                        Your work belongs here
                                    </p>

                                    <p className="mt-1 text-sm text-slate-400">
                                        Your portfolio projects will appear here.
                                    </p>
                                </div>
                            </InfoCard>
                        )}

                        {/* EXPERIENCE TAB */}
                        {activeTab === "Experience" && (
                            <InfoCard title="Experience">
                                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-400">
                                    {profile.experience ||
                                        "Add your experience to tell others about the work you have done."}
                                </p>
                            </InfoCard>
                        )}
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
