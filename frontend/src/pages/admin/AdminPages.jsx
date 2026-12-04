
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Users,
    Layers3,
    BriefcaseBusiness,
    Flag,
    RefreshCw,
    Search,
    Trash2,
    Save,
    AlertTriangle,
    X,
    CheckCircle2,
    XCircle,
    ShieldCheck
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

/* =========================================================
   THEME
========================================================= */

function useAdminTheme() {
    const [light, setLight] = useState(() => {
        return (
            localStorage.getItem("skillspace-theme") === "light" ||
            document.documentElement.dataset.workspaceTheme === "light"
        );
    });

    useEffect(() => {
        const syncTheme = (event) => {
            const theme =
                event.detail?.theme ||
                document.documentElement.dataset.workspaceTheme ||
                document.body.dataset.workspaceTheme ||
                localStorage.getItem("skillspace-theme") ||
                "dark";

            setLight(theme === "light");
        };

        window.addEventListener("skillspace-theme-change", syncTheme);

        return () => {
            window.removeEventListener("skillspace-theme-change", syncTheme);
        };
    }, []);

    return light;
}

function useStyles() {
    const light = useAdminTheme();

    return {
        light,

        page: light
            ? "text-[#172033]"
            : "text-[#f4f6f7]",

        panel: light
            ? "rounded-2xl border border-[#dce3ed] bg-white shadow-sm"
            : "rounded-2xl border border-white/10 bg-[#172326] shadow-sm",

        input: light
            ? "w-full rounded-xl border border-[#dce3ed] bg-white px-3 py-2.5 text-sm text-[#172033] placeholder:text-slate-400 outline-none transition focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/10"
            : "w-full rounded-xl border border-white/15 bg-[#101a1d] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/20",

        primary: "inline-flex items-center justify-center gap-2 rounded-xl bg-[#20b6a9] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#168f86] disabled:cursor-not-allowed disabled:opacity-50",

        secondary: light
            ? "inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce3ed] bg-white px-3 py-2 text-sm font-medium text-[#475569] transition hover:bg-[#f1f5f9]"
            : "inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#172326] px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/[0.07]",

        heading: light ? "text-[#172033]" : "text-white",
        muted: light ? "text-[#64748b]" : "text-slate-400",

        tableHead: light
            ? "bg-[#f8fafc] text-xs uppercase tracking-wide text-[#64748b]"
            : "bg-[#101a1d] text-xs uppercase tracking-wide text-slate-400",

        tableDivider: light
            ? "divide-y divide-[#e8edf3]"
            : "divide-y divide-white/[0.07]",

        tableText: light ? "text-[#475569]" : "text-slate-300",

        tableStrong: light ? "text-[#172033]" : "text-white",

        modal: light
            ? "border border-[#dce3ed] bg-white text-[#172033]"
            : "border border-white/10 bg-[#172326] text-white",

        modalMuted: light ? "text-[#64748b]" : "text-slate-400",

        cancel: light
            ? "rounded-xl border border-[#dce3ed] px-4 py-2.5 text-sm font-semibold text-[#475569] transition hover:bg-[#f1f5f9]"
            : "rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
    };
}

/* =========================================================
   BUTTON COLORS
========================================================= */

const dangerButton =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-100";

const darkDangerButton =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-400 transition hover:border-red-500/50 hover:bg-red-500/20";

const successButton =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-100";

const darkSuccessButton =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-400 transition hover:border-emerald-500/50 hover:bg-emerald-500/20";

function ActionButton({ children, variant = "secondary", ...props }) {
    const { light, secondary } = useStyles();

    const styles = {
        secondary,
        danger: light ? dangerButton : darkDangerButton,
        success: light ? successButton : darkSuccessButton
    };

    return (
        <button
            type="button"
            className={`${styles[variant]} disabled:cursor-not-allowed disabled:opacity-50`}
            {...props}
        >
            {children}
        </button>
    );
}

/* =========================================================
   BADGES
========================================================= */

function StatusBadge({ value }) {
    const normalized = String(value || "unknown").toLowerCase();

    const good = [
        "active",
        "open",
        "resolved",
        "completed",
        "admin",
        "reviewed"
    ];

    const bad = [
        "inactive",
        "dismissed",
        "rejected",
        "cancelled",
        "closed"
    ];

    const color = good.includes(normalized)
        ? "bg-emerald-500/10 text-emerald-500"
        : bad.includes(normalized)
            ? "bg-red-500/10 text-red-500"
            : "bg-amber-500/10 text-amber-500";

    return (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${color}`}>
            {String(value || "unknown").replaceAll("_", " ")}
        </span>
    );
}

/* =========================================================
   PAGE HEADING
========================================================= */

function PageHeading({ title, description, action }) {
    const styles = useStyles();

    return (
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 className={`text-2xl font-bold tracking-tight md:text-3xl ${styles.heading}`}>
                    {title}
                </h1>

                <p className={`mt-1 text-sm ${styles.muted}`}>
                    {description}
                </p>
            </div>

            {action}
        </div>
    );
}

/* =========================================================
   DATA HOOK
========================================================= */

function useAdminData(endpoint, key) {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get(`/admin/${endpoint}`);
            setData(response.data[key] || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to load ${endpoint}.`
            );
        } finally {
            setLoading(false);
        }
    }, [endpoint, key]);

    useEffect(() => {
        load();
    }, [load]);

    return { data, setData, loading, error, load };
}

/* =========================================================
   NOTIFICATIONS
========================================================= */

function Notice({ error, message }) {
    if (!error && !message) return null;

    return (
        <div
            className={`mb-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
                error
                    ? "border-red-500/30 bg-red-500/10 text-red-500"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
            }`}
        >
            {error ? <XCircle size={17} /> : <CheckCircle2 size={17} />}
            {error || message}
        </div>
    );
}

/* =========================================================
   TABLE
========================================================= */

function TableShell({ children, loading, error, empty }) {
    const styles = useStyles();

    return (
        <div className={`${styles.panel} overflow-hidden`}>
            {loading ? (
                <div className={`p-10 text-center text-sm ${styles.muted}`}>
                    Loading...
                </div>
            ) : error ? (
                <div className="p-10 text-center text-sm text-red-500">
                    {error}
                </div>
            ) : children || (
                <div className={`p-10 text-center text-sm ${styles.muted}`}>
                    {empty || "No records found."}
                </div>
            )}
        </div>
    );
}

/* =========================================================
   SEARCH
========================================================= */

function SearchBox({ value, onChange, placeholder = "Search..." }) {
    const styles = useStyles();

    return (
        <div className="relative w-full sm:max-w-xs">
            <Search
                className={`absolute left-3 top-1/2 -translate-y-1/2 ${styles.muted}`}
                size={16}
            />

            <input
                className={`${styles.input} pl-9`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}

/* =========================================================
   CONFIRMATION MODAL
========================================================= */

function ConfirmDialog({ confirmation, onClose, onConfirm, busy }) {
    const styles = useStyles();

    if (!confirmation) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                className={`w-full max-w-md rounded-2xl p-6 shadow-2xl ${styles.modal}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-500">
                        <AlertTriangle size={24} />
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className={styles.modalMuted}
                        aria-label="Close confirmation"
                    >
                        <X size={21} />
                    </button>
                </div>

                <h2 className="text-lg font-bold">
                    {confirmation.title}
                </h2>

                <p className={`mt-2 text-sm leading-relaxed ${styles.modalMuted}`}>
                    {confirmation.message}
                </p>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className={styles.cancel}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 ${
                            confirmation.danger
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-[#20b6a9] hover:bg-[#168f86]"
                        }`}
                    >
                        {busy ? "Please wait..." : confirmation.confirmText || "Confirm"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function useConfirmation() {
    const [confirmation, setConfirmation] = useState(null);
    const [busy, setBusy] = useState(false);

    const ask = (config) => setConfirmation(config);

    const close = () => {
        if (!busy) setConfirmation(null);
    };

    const confirm = async () => {
        if (!confirmation?.onConfirm) return;

        setBusy(true);

        try {
            await confirmation.onConfirm();
            setConfirmation(null);
        } finally {
            setBusy(false);
        }
    };

    return {
        confirmation,
        busy,
        ask,
        close,
        confirm
    };
}

/* =========================================================
   ADMIN OVERVIEW
========================================================= */

export function AdminOverview() {
    const styles = useStyles();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = async () => {
        setLoading(true);

        try {
            const res = await api.get("/admin/overview");
            setData(res.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load overview."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const cards = [
        {
            label: "Users",
            value: data?.stats?.users,
            icon: Users
        },
        {
            label: "Live services",
            value: data?.stats?.services,
            icon: Layers3
        },
        {
            label: "Open projects",
            value: data?.stats?.projects,
            icon: BriefcaseBusiness
        },
        {
            label: "Open reports",
            value: data?.stats?.reports,
            icon: Flag
        }
    ];

    return (
        <>
            <PageHeading
                title="Admin overview"
                description="Manage your SkillSpace community."
                action={
                    <button className={styles.secondary} onClick={load}>
                        <RefreshCw size={15} /> Refresh
                    </button>
                }
            />

            {error && <Notice error={error} />}

            {loading ? (
                <div className={`${styles.panel} p-10 text-center ${styles.muted}`}>
                    Loading dashboard...
                </div>
            ) : (
                <>
                    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {cards.map(({ label, value, icon: Icon }) => (
                            <div
                                key={label}
                                className={`rounded-2xl border p-5 shadow-sm transition-colors duration-300 ${
                                    styles.light
                                        ? "border-[#dce3ed] bg-white"
                                        : "border-white/10 bg-[#172326]"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <p className={`text-sm ${
                                        styles.light ? "text-[#64748b]" : "text-slate-300"
                                    }`}>
                                        {label}
                                    </p>

                                    <Icon
                                        size={20}
                                        className="text-[#20b6a9]"
                                    />
                                </div>

                                <p className="mt-4 text-4xl font-bold text-[#20b6a9]">
                                    {value ?? 0}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="grid gap-5 xl:grid-cols-2">
                        <section className={styles.panel}>
                            <div className={`border-b px-5 py-4 font-semibold ${styles.tableDivider}`}>
                                Recent users
                            </div>

                            <div className={styles.tableDivider}>
                                {(data?.recentUsers || []).map((u) => (
                                    <div
                                        key={u.id}
                                        className="flex items-center justify-between gap-3 px-5 py-4"
                                    >
                                        <div>
                                            <p className={`font-medium ${styles.tableStrong}`}>
                                                {u.full_name || u.email}
                                            </p>
                                            <p className={`text-xs ${styles.muted}`}>
                                                {u.email}
                                            </p>
                                        </div>

                                        <StatusBadge value={u.role} />
                                    </div>
                                ))}

                                {!data?.recentUsers?.length && (
                                    <p className={`p-5 text-sm ${styles.muted}`}>
                                        No users yet.
                                    </p>
                                )}
                            </div>

                            <div className="border-t border-white/10 px-5 py-3">
                                <Link
                                    className="text-sm font-semibold text-[#20b6a9]"
                                    to="/admin/users"
                                >
                                    Manage users →
                                </Link>
                            </div>
                        </section>

                        <section className={styles.panel}>
                            <div className="border-b border-white/10 px-5 py-4 font-semibold">
                                Recent reports
                            </div>

                            <div className={styles.tableDivider}>
                                {(data?.recentReports || []).map((r) => (
                                    <div
                                        key={r.id}
                                        className="flex items-center justify-between gap-3 px-5 py-4"
                                    >
                                        <div className="min-w-0">
                                            <p className={`truncate font-medium ${styles.tableStrong}`}>
                                                {r.concern_type || "Community report"}
                                            </p>
                                            <p className={`truncate text-xs ${styles.muted}`}>
                                                {r.description}
                                            </p>
                                        </div>

                                        <StatusBadge value={r.status} />
                                    </div>
                                ))}

                                {!data?.recentReports?.length && (
                                    <p className={`p-5 text-sm ${styles.muted}`}>
                                        No reports submitted.
                                    </p>
                                )}
                            </div>

                            <div className="border-t border-white/10 px-5 py-3">
                                <Link
                                    className="text-sm font-semibold text-[#20b6a9]"
                                    to="/admin/reports"
                                >
                                    Review reports →
                                </Link>
                            </div>
                        </section>
                    </div>
                </>
            )}
        </>
    );
}

/* =========================================================
   ADMIN USERS
========================================================= */

export function AdminUsers() {
    const styles = useStyles();

    const { data, loading, error, load } = useAdminData("users", "users");

    const [search, setSearch] = useState("");
    const [notice, setNotice] = useState("");
    const [problem, setProblem] = useState("");
    const [editing, setEditing] = useState(null);
    const [busy, setBusy] = useState(false);

    const { user } = useAuth();
    const confirmation = useConfirmation();

    const filtered = data.filter((u) =>
        `${u.full_name || ""} ${u.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const save = async () => {
        setBusy(true);
        setProblem("");
        setNotice("");

        try {
            await api.patch(`/admin/users/${editing.id}`, {
                full_name: editing.full_name,
                email: editing.email
            });

            setNotice("User details updated.");
            setEditing(null);
            await load();
        } catch (err) {
            setProblem(
                err.response?.data?.message ||
                "Unable to update user."
            );
        } finally {
            setBusy(false);
        }
    };

    const toggle = async (u) => {
        setProblem("");
        setNotice("");

        try {
            await api.patch(`/admin/users/${u.id}`, {
                is_active: !u.is_active
            });

            setNotice(
                `Account ${u.is_active ? "deactivated" : "reactivated"}.`
            );

            await load();
        } catch (err) {
            setProblem(
                err.response?.data?.message ||
                "Unable to update account."
            );
            throw err;
        }
    };

    const askToggle = (u) => {
        const deactivate = Number(u.is_active) === 1;

        confirmation.ask({
            title: deactivate ? "Deactivate this account?" : "Reactivate this account?",
            message: deactivate
                ? `Are you sure you want to deactivate ${u.full_name || u.email}? The account will no longer be active on SkillSpace.`
                : `Are you sure you want to reactivate ${u.full_name || u.email}?`,
            confirmText: deactivate ? "Yes, deactivate" : "Yes, reactivate",
            danger: deactivate,
            onConfirm: () => toggle(u)
        });
    };

    return (
        <>
            <PageHeading
                title="Users"
                description="Manage SkillSpace community accounts."
                action={
                    <button className={styles.secondary} onClick={load}>
                        <RefreshCw size={15} /> Refresh
                    </button>
                }
            />

            <Notice error={problem || error} message={notice} />

            <div className="mb-4">
                <SearchBox
                    value={search}
                    onChange={setSearch}
                    placeholder="Search name or email..."
                />
            </div>

            <TableShell
                loading={loading}
                error={error}
                empty="No users match your search."
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className={styles.tableHead}>
                            <tr>
                                {["User", "Email", "Role", "Status", "Joined", "Action"].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className={styles.tableDivider}>
                            {filtered.map((u) => (
                                <tr key={u.id} className="transition-colors hover:bg-[#20b6a9]/[0.04]">
                                    <td className={`px-5 py-4 font-semibold ${styles.tableStrong}`}>
                                        {u.full_name || "No name"}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        {u.email}
                                    </td>

                                    <td className="px-5 py-4">
                                        <StatusBadge value={u.role} />
                                    </td>

                                    <td className="px-5 py-4">
                                        <StatusBadge value={Number(u.is_active) ? "active" : "inactive"} />
                                    </td>

                                    <td className={`px-5 py-4 ${styles.muted}`}>
                                        {u.created_at
                                            ? new Date(u.created_at).toLocaleDateString()
                                            : "—"}
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <ActionButton onClick={() => setEditing({ ...u })}>
                                                Edit
                                            </ActionButton>

                                            {u.role !== "admin" && (
                                                <ActionButton
                                                    variant={Number(u.is_active) ? "danger" : "success"}
                                                    onClick={() => askToggle(u)}
                                                >
                                                    {Number(u.is_active) ? "Deactivate" : "Reactivate"}
                                                </ActionButton>
                                            )}

                                            {Number(u.id) === Number(user?.id) && (
                                                <span className={`self-center text-xs ${styles.muted}`}>
                                                    You
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableShell>

            {editing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
                    <div className={`w-full max-w-md rounded-2xl p-6 shadow-xl ${styles.modal}`}>
                        <h2 className="text-lg font-bold">Edit user</h2>

                        <label className="mt-4 block text-sm font-medium">
                            Full name
                        </label>

                        <input
                            className={`${styles.input} mt-1`}
                            value={editing.full_name || ""}
                            onChange={(e) =>
                                setEditing({ ...editing, full_name: e.target.value })
                            }
                        />

                        <label className="mt-4 block text-sm font-medium">
                            Email
                        </label>

                        <input
                            className={`${styles.input} mt-1`}
                            type="email"
                            value={editing.email || ""}
                            onChange={(e) =>
                                setEditing({ ...editing, email: e.target.value })
                            }
                        />

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                className={styles.cancel}
                                onClick={() => setEditing(null)}
                            >
                                Cancel
                            </button>

                            <button
                                className={styles.primary}
                                disabled={busy}
                                onClick={save}
                            >
                                <Save size={15} />
                                {busy ? "Saving..." : "Save"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                confirmation={confirmation.confirmation}
                onClose={confirmation.close}
                onConfirm={confirmation.confirm}
                busy={confirmation.busy}
            />
        </>
    );
}

/* =========================================================
   ADMIN SERVICES
========================================================= */

export function AdminServices() {
    const styles = useStyles();

    const { data, loading, error, load } = useAdminData("services", "services");

    const [search, setSearch] = useState("");
    const [problem, setProblem] = useState("");
    const [notice, setNotice] = useState("");

    const confirmation = useConfirmation();

    const filtered = data.filter((s) =>
        `${s.title} ${s.provider_name || ""} ${s.provider_email || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const change = async (s, status) => {
        setProblem("");
        setNotice("");

        try {
            await api.patch(`/admin/services/${s.id}/status`, { status });

            setNotice(
                status === "inactive"
                    ? "Service deactivated successfully."
                    : "Service reactivated successfully."
            );

            await load();
        } catch (e) {
            setProblem(
                e.response?.data?.message ||
                "Unable to update service."
            );
            throw e;
        }
    };

    const askChange = (s) => {
        const deactivate = s.status === "active";
        const nextStatus = deactivate ? "inactive" : "active";

        confirmation.ask({
            title: deactivate ? "Deactivate this service?" : "Reactivate this service?",
            message: deactivate
                ? `Are you sure you want to deactivate "${s.title}"? It will no longer be available as an active service listing.`
                : `Are you sure you want to reactivate "${s.title}"?`,
            confirmText: deactivate ? "Yes, deactivate" : "Yes, reactivate",
            danger: deactivate,
            onConfirm: () => change(s, nextStatus)
        });
    };

    return (
        <>
            <PageHeading
                title="Services"
                description="Keep service listings clear and relevant."
                action={
                    <button className={styles.secondary} onClick={load}>
                        <RefreshCw size={15} /> Refresh
                    </button>
                }
            />

            <Notice error={problem || error} message={notice} />

            <div className="mb-4">
                <SearchBox
                    value={search}
                    onChange={setSearch}
                    placeholder="Search service or provider..."
                />
            </div>

            <TableShell loading={loading} error={error} empty="No services found.">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className={styles.tableHead}>
                            <tr>
                                {["Service", "Offered by", "Rate", "Status", "Action"].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className={styles.tableDivider}>
                            {filtered.map((s) => (
                                <tr key={s.id} className="transition-colors hover:bg-[#20b6a9]/[0.04]">
                                    <td className={`px-5 py-4 font-semibold ${styles.tableStrong}`}>
                                        {s.title}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        {s.provider_name || s.provider_email || "Unknown"}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        ₱{Number(s.service_rate || 0).toLocaleString()}
                                    </td>

                                    <td className="px-5 py-4">
                                        <StatusBadge value={s.status} />
                                    </td>

                                    <td className="px-5 py-4">
                                        <ActionButton
                                            variant={s.status === "active" ? "danger" : "success"}
                                            onClick={() => askChange(s)}
                                        >
                                            {s.status === "active" ? "Deactivate" : "Reactivate"}
                                        </ActionButton>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableShell>

            <ConfirmDialog
                confirmation={confirmation.confirmation}
                onClose={confirmation.close}
                onConfirm={confirmation.confirm}
                busy={confirmation.busy}
            />
        </>
    );
}

/* =========================================================
   ADMIN PROJECTS
========================================================= */

export function AdminProjects() {
    const styles = useStyles();

    const { data, loading, error, load } = useAdminData("projects", "projects");

    const [search, setSearch] = useState("");
    const [problem, setProblem] = useState("");
    const [notice, setNotice] = useState("");

    const confirmation = useConfirmation();

    const filtered = data.filter((p) =>
        `${p.title} ${p.owner_name || ""} ${p.owner_email || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const change = async (p, status) => {
        setProblem("");
        setNotice("");

        try {
            await api.patch(`/admin/projects/${p.id}/status`, { status });

            setNotice(
                status === "cancelled"
                    ? "Project closed successfully."
                    : "Project reopened successfully."
            );

            await load();
        } catch (e) {
            setProblem(
                e.response?.data?.message ||
                "Unable to update project."
            );
            throw e;
        }
    };

    const askChange = (p) => {
        const closeProject = p.status === "open";
        const nextStatus = closeProject ? "cancelled" : "open";

        confirmation.ask({
            title: closeProject ? "Close this project?" : "Reopen this project?",
            message: closeProject
                ? `Are you sure you want to close "${p.title}"? It will no longer appear as an open project.`
                : `Are you sure you want to reopen "${p.title}"?`,
            confirmText: closeProject ? "Yes, close project" : "Yes, reopen",
            danger: closeProject,
            onConfirm: () => change(p, nextStatus)
        });
    };

    return (
        <>
            <PageHeading
                title="Projects"
                description="View and moderate project posts across the community."
                action={
                    <button className={styles.secondary} onClick={load}>
                        <RefreshCw size={15} /> Refresh
                    </button>
                }
            />

            <Notice error={problem || error} message={notice} />

            <div className="mb-4">
                <SearchBox
                    value={search}
                    onChange={setSearch}
                    placeholder="Search project or owner..."
                />
            </div>

            <TableShell loading={loading} error={error} empty="No projects found.">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className={styles.tableHead}>
                            <tr>
                                {["Project", "Posted by", "Budget", "Deadline", "Status", "Action"].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className={styles.tableDivider}>
                            {filtered.map((p) => (
                                <tr key={p.id} className="transition-colors hover:bg-[#20b6a9]/[0.04]">
                                    <td className={`px-5 py-4 font-semibold ${styles.tableStrong}`}>
                                        {p.title}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        {p.owner_name || p.owner_email || "Unknown"}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        {p.budget == null
                                            ? "—"
                                            : `₱${Number(p.budget).toLocaleString()}`}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        {p.deadline
                                            ? new Date(p.deadline).toLocaleDateString()
                                            : "—"}
                                    </td>

                                    <td className="px-5 py-4">
                                        <StatusBadge value={p.status} />
                                    </td>

                                    <td className="px-5 py-4">
                                        <ActionButton
                                            variant={p.status === "open" ? "danger" : "success"}
                                            onClick={() => askChange(p)}
                                        >
                                            {p.status === "open" ? "Close" : "Reopen"}
                                        </ActionButton>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableShell>

            <ConfirmDialog
                confirmation={confirmation.confirmation}
                onClose={confirmation.close}
                onConfirm={confirmation.confirm}
                busy={confirmation.busy}
            />
        </>
    );
}

/* =========================================================
   ADMIN REPORTS
========================================================= */

export function AdminReports() {
    const styles = useStyles();

    const { data, loading, error, load } = useAdminData("reports", "reports");

    const [problem, setProblem] = useState("");
    const [notice, setNotice] = useState("");

    const confirmation = useConfirmation();

    const change = async (r, status) => {
        setProblem("");
        setNotice("");

        try {
            await api.patch(`/admin/reports/${r.id}/status`, { status });

            setNotice(`Report marked as ${status}.`);

            await load();
        } catch (e) {
            setProblem(
                e.response?.data?.message ||
                "Unable to update report."
            );
            throw e;
        }
    };

    const askChange = (r, status) => {
        const labels = {
            reviewed: "mark this report as reviewed",
            resolved: "mark this report as resolved",
            dismissed: "dismiss this report"
        };

        confirmation.ask({
            title: "Update report status?",
            message: `Are you sure you want to ${labels[status]}?`,
            confirmText: `Yes, ${status}`,
            danger: status === "dismissed",
            onConfirm: () => change(r, status)
        });
    };

    return (
        <>
            <PageHeading
                title="Reports"
                description="Review content flagged by the community."
                action={
                    <button className={styles.secondary} onClick={load}>
                        <RefreshCw size={15} /> Refresh
                    </button>
                }
            />

            <Notice error={problem || error} message={notice} />

            <TableShell
                loading={loading}
                error={error}
                empty="No reports have been submitted."
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-sm">
                        <thead className={styles.tableHead}>
                            <tr>
                                {[
                                    "Reported item / concern",
                                    "Reporter",
                                    "Reported user",
                                    "Description",
                                    "Status",
                                    "Action"
                                ].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className={styles.tableDivider}>
                            {data.map((r) => (
                                <tr key={r.id} className="transition-colors hover:bg-[#20b6a9]/[0.04]">
                                    <td className={`px-5 py-4 font-semibold ${styles.tableStrong}`}>
                                        {r.concern_type || "Community report"}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        {r.reporter_name || r.reporter_email || r.reporter_id}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        {r.reported_name || r.reported_email || "—"}
                                    </td>

                                    <td className={`max-w-xs px-5 py-4 ${styles.tableText}`}>
                                        {r.description}
                                    </td>

                                    <td className="px-5 py-4">
                                        <StatusBadge value={r.status} />
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex flex-wrap gap-2">
                                            <ActionButton
                                                variant="secondary"
                                                onClick={() => askChange(r, "reviewed")}
                                            >
                                                Review
                                            </ActionButton>

                                            <ActionButton
                                                variant="success"
                                                onClick={() => askChange(r, "resolved")}
                                            >
                                                Resolve
                                            </ActionButton>

                                            <ActionButton
                                                variant="danger"
                                                onClick={() => askChange(r, "dismissed")}
                                            >
                                                Dismiss
                                            </ActionButton>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableShell>

            <ConfirmDialog
                confirmation={confirmation.confirmation}
                onClose={confirmation.close}
                onConfirm={confirmation.confirm}
                busy={confirmation.busy}
            />
        </>
    );
}

/* =========================================================
   ADMIN REVIEWS
========================================================= */

export function AdminReviews() {
    const styles = useStyles();

    const { data, loading, error, load } = useAdminData("reviews", "reviews");

    const [problem, setProblem] = useState("");
    const [notice, setNotice] = useState("");

    const confirmation = useConfirmation();

    const remove = async (r) => {
        setProblem("");
        setNotice("");

        try {
            await api.delete(`/admin/reviews/${r.id}`);

            setNotice("Review deleted.");
            await load();
        } catch (e) {
            setProblem(
                e.response?.data?.message ||
                "Unable to delete review."
            );
            throw e;
        }
    };

    const askRemove = (r) => {
        confirmation.ask({
            title: "Delete this review?",
            message: "This action permanently deletes the selected review. This cannot be undone.",
            confirmText: "Yes, delete review",
            danger: true,
            onConfirm: () => remove(r)
        });
    };

    return (
        <>
            <PageHeading
                title="Reviews"
                description="Browse ratings and community feedback."
                action={
                    <button className={styles.secondary} onClick={load}>
                        <RefreshCw size={15} /> Refresh
                    </button>
                }
            />

            <Notice error={problem || error} message={notice} />

            <TableShell
                loading={loading}
                error={error}
                empty="No reviews have been submitted."
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-sm">
                        <thead className={styles.tableHead}>
                            <tr>
                                {["Reviewer", "Reviewed user", "Rating", "Feedback", "Date", "Action"].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className={styles.tableDivider}>
                            {data.map((r) => (
                                <tr key={r.id} className="transition-colors hover:bg-[#20b6a9]/[0.04]">
                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        {r.reviewer_name || r.reviewer_email || "Unknown"}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.tableText}`}>
                                        {r.reviewed_name || r.reviewed_email || "Unknown"}
                                    </td>

                                    <td className={`px-5 py-4 font-semibold ${styles.tableStrong}`}>
                                        {r.rating} / 5
                                    </td>

                                    <td className={`max-w-xs px-5 py-4 ${styles.tableText}`}>
                                        {r.feedback || "No written feedback"}
                                    </td>

                                    <td className={`px-5 py-4 ${styles.muted}`}>
                                        {r.created_at
                                            ? new Date(r.created_at).toLocaleDateString()
                                            : "—"}
                                    </td>

                                    <td className="px-5 py-4">
                                        <ActionButton
                                            variant="danger"
                                            onClick={() => askRemove(r)}
                                        >
                                            <Trash2 size={14} /> Delete
                                        </ActionButton>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableShell>

            <ConfirmDialog
                confirmation={confirmation.confirmation}
                onClose={confirmation.close}
                onConfirm={confirmation.confirm}
                busy={confirmation.busy}
            />
        </>
    );
}

/* =========================================================
   ADMIN SETTINGS
========================================================= */

export function AdminSettings() {
    const styles = useStyles();

    const [form, setForm] = useState({
        website_name: "SkillSpace",
        support_email: "support@skillspace.edu"
    });

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        api.get("/admin/settings")
            .then((r) => {
                setForm((f) => ({ ...f, ...r.data.settings }));
            })
            .catch((e) => {
                setError(
                    e.response?.data?.message ||
                    "Unable to load settings."
                );
            })
            .finally(() => setLoading(false));
    }, []);

    const save = async (e) => {
        e.preventDefault();

        setBusy(true);
        setError("");
        setNotice("");

        try {
            await api.put("/admin/settings", form);
            setNotice("Platform settings saved successfully.");
        } catch (e) {
            setError(
                e.response?.data?.message ||
                "Unable to save settings."
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <PageHeading
                title="Settings"
                description="Manage the essentials for your platform."
            />

            <Notice error={error} message={notice} />

            <form
                onSubmit={save}
                className={`${styles.panel} max-w-3xl p-6 md:p-8`}
            >
                <h2 className={`text-lg font-bold ${styles.heading}`}>
                    Platform
                </h2>

                <p className={`mb-6 mt-1 text-sm ${styles.muted}`}>
                    These details are stored in your database.
                </p>

                <label className={`mb-2 block text-sm font-medium ${styles.tableStrong}`}>
                    Website name
                </label>

                <input
                    className={`${styles.input} mb-5`}
                    value={form.website_name || ""}
                    onChange={(e) =>
                        setForm({ ...form, website_name: e.target.value })
                    }
                    disabled={loading}
                />

                <label className={`mb-2 block text-sm font-medium ${styles.tableStrong}`}>
                    Support email
                </label>

                <input
                    className={`${styles.input} mb-6`}
                    type="email"
                    value={form.support_email || ""}
                    onChange={(e) =>
                        setForm({ ...form, support_email: e.target.value })
                    }
                    disabled={loading}
                />

                <button className={styles.primary} disabled={busy || loading}>
                    <Save size={16} />
                    {busy ? "Saving..." : "Save changes"}
                </button>
            </form>
        </>
    );
}

/* =========================================================
   ADMIN ACCOUNT
========================================================= */

export function AdminAccount() {
    const styles = useStyles();

    const { updateUser, logout } = useAuth();

    const [form, setForm] = useState({
        full_name: "Administrator",
        email: "admin@gmail.com"
    });

    const [password, setPassword] = useState({
        current_password: "",
        new_password: ""
    });

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        api.get("/admin/account")
            .then((r) => {
                setForm({
                    full_name: r.data.account.full_name || "Administrator",
                    email: r.data.account.email
                });
            })
            .catch((e) => {
                setError(
                    e.response?.data?.message ||
                    "Unable to load account."
                );
            })
            .finally(() => setLoading(false));
    }, []);

    const save = async (e) => {
        e.preventDefault();

        setBusy(true);
        setError("");
        setNotice("");

        try {
            const r = await api.put("/admin/account", form);

            updateUser(r.data.user);
            setNotice("Administrator details updated.");
        } catch (e) {
            setError(
                e.response?.data?.message ||
                "Unable to update account."
            );
        } finally {
            setBusy(false);
        }
    };

    const changePassword = async (e) => {
        e.preventDefault();

        setBusy(true);
        setError("");
        setNotice("");

        try {
            const r = await api.put("/admin/account/password", password);

            setNotice(r.data.message);

            setPassword({
                current_password: "",
                new_password: ""
            });

            logout();
            window.location.href = "/login";
        } catch (e) {
            setError(
                e.response?.data?.message ||
                "Unable to change password."
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <PageHeading
                title="Administrator"
                description="Manage your authorized SkillSpace account."
            />

            <Notice error={error} message={notice} />

            <form
                onSubmit={save}
                className={`${styles.panel} mb-5 max-w-3xl p-6 md:p-8`}
            >
                <div className="mb-6 flex items-center justify-between">
                    <h2 className={`text-lg font-bold ${styles.heading}`}>
                        Account details
                    </h2>

                    <span className="inline-flex items-center gap-1 rounded-full bg-[#20b6a9]/10 px-3 py-1 text-xs font-semibold text-[#20b6a9]">
                        <ShieldCheck size={14} />
                        Admin
                    </span>
                </div>

                <label className={`mb-2 block text-sm font-medium ${styles.tableStrong}`}>
                    Name
                </label>

                <input
                    className={`${styles.input} mb-5`}
                    value={form.full_name}
                    onChange={(e) =>
                        setForm({ ...form, full_name: e.target.value })
                    }
                    disabled={loading}
                />

                <label className={`mb-2 block text-sm font-medium ${styles.tableStrong}`}>
                    Email
                </label>

                <input
                    className={`${styles.input} mb-5`}
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                    }
                    disabled={loading}
                />

                <p className={`mb-6 text-sm ${styles.muted}`}>
                    Role: Administrator · authorized account
                </p>

                <button className={styles.primary} disabled={busy || loading}>
                    <Save size={16} />
                    Save changes
                </button>
            </form>

            <form
                onSubmit={changePassword}
                className={`${styles.panel} max-w-3xl p-6 md:p-8`}
            >
                <h2 className={`text-lg font-bold ${styles.heading}`}>
                    Password
                </h2>

                <p className={`mb-6 mt-1 text-sm ${styles.muted}`}>
                    Use a unique password for admin access.
                </p>

                <label className={`mb-2 block text-sm font-medium ${styles.tableStrong}`}>
                    Current password
                </label>

                <input
                    className={`${styles.input} mb-5`}
                    type="password"
                    autoComplete="current-password"
                    value={password.current_password}
                    onChange={(e) =>
                        setPassword({
                            ...password,
                            current_password: e.target.value
                        })
                    }
                    required
                />

                <label className={`mb-2 block text-sm font-medium ${styles.tableStrong}`}>
                    New password
                </label>

                <input
                    className={`${styles.input} mb-6`}
                    type="password"
                    minLength={8}
                    autoComplete="new-password"
                    value={password.new_password}
                    onChange={(e) =>
                        setPassword({
                            ...password,
                            new_password: e.target.value
                        })
                    }
                    required
                />

                <button className={styles.primary} disabled={busy}>
                    Change password
                </button>
            </form>
        </>
    );
}
