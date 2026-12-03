import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Users, Layers3, BriefcaseBusiness, Flag, RefreshCw,
    Search, CheckCircle2, XCircle, Trash2, Eye, Save
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

/* THEME COLORS */
const panel = "admin-panel rounded-2xl border border-slate-200 bg-white shadow-sm";
const input = "admin-input w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#20b6a9] focus:ring-2 focus:ring-[#20b6a9]/10";
const button = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#20b6a9] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#168f86] disabled:opacity-50";
const secondary = "admin-secondary inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50";

const badge = (value) => {
    const good = ["active", "open", "resolved", "completed", "admin"];
    const bad = ["inactive", "dismissed", "rejected", "cancelled"];

    const cls = good.includes(String(value).toLowerCase())
        ? "bg-emerald-50 text-emerald-700"
        : bad.includes(String(value).toLowerCase())
            ? "bg-slate-100 text-slate-600"
            : "bg-amber-50 text-amber-700";

    return (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>
            {String(value || "unknown").replaceAll("_", " ")}
        </span>
    );
};

/*
  These styles use the actual workspace theme attribute.
  This avoids Tailwind missing dynamically generated dark-mode classes.
*/
function AdminThemeStyles() {
    return (
        <style>{`
            /* DARK MODE: panels and rectangles */
            html[data-workspace-theme="dark"] .admin-pages-theme .admin-panel,
            body[data-workspace-theme="dark"] .admin-pages-theme .admin-panel,
            [data-workspace-theme="dark"] .admin-pages-theme .admin-panel {
                background-color: #172326 !important;
                border-color: rgba(255,255,255,0.10) !important;
                color: #f4f6f7 !important;
            }

            /* DARK MODE: inputs and fields */
            html[data-workspace-theme="dark"] .admin-pages-theme .admin-input,
            body[data-workspace-theme="dark"] .admin-pages-theme .admin-input,
            [data-workspace-theme="dark"] .admin-pages-theme .admin-input {
                background-color: #101b1e !important;
                border-color: rgba(255,255,255,0.14) !important;
                color: #f4f6f7 !important;
            }

            html[data-workspace-theme="dark"] .admin-pages-theme .admin-input::placeholder,
            body[data-workspace-theme="dark"] .admin-pages-theme .admin-input::placeholder,
            [data-workspace-theme="dark"] .admin-pages-theme .admin-input::placeholder {
                color: #94a3b8 !important;
            }

            /* DARK MODE: secondary buttons */
            html[data-workspace-theme="dark"] .admin-pages-theme .admin-secondary,
            body[data-workspace-theme="dark"] .admin-pages-theme .admin-secondary,
            [data-workspace-theme="dark"] .admin-pages-theme .admin-secondary {
                background-color: #172326 !important;
                border-color: rgba(255,255,255,0.14) !important;
                color: #cbd5e1 !important;
            }

            html[data-workspace-theme="dark"] .admin-pages-theme .admin-secondary:hover,
            body[data-workspace-theme="dark"] .admin-pages-theme .admin-secondary:hover,
            [data-workspace-theme="dark"] .admin-pages-theme .admin-secondary:hover {
                background-color: #243438 !important;
            }

            /* DARK MODE: headings and text */
            html[data-workspace-theme="dark"] .admin-pages-theme .text-slate-900,
            body[data-workspace-theme="dark"] .admin-pages-theme .text-slate-900,
            [data-workspace-theme="dark"] .admin-pages-theme .text-slate-900,
            html[data-workspace-theme="dark"] .admin-pages-theme .text-slate-800,
            body[data-workspace-theme="dark"] .admin-pages-theme .text-slate-800,
            [data-workspace-theme="dark"] .admin-pages-theme .text-slate-800 {
                color: #f1f5f9 !important;
            }

            html[data-workspace-theme="dark"] .admin-pages-theme .text-slate-700,
            body[data-workspace-theme="dark"] .admin-pages-theme .text-slate-700,
            [data-workspace-theme="dark"] .admin-pages-theme .text-slate-700,
            html[data-workspace-theme="dark"] .admin-pages-theme .text-slate-600,
            body[data-workspace-theme="dark"] .admin-pages-theme .text-slate-600,
            [data-workspace-theme="dark"] .admin-pages-theme .text-slate-600,
            html[data-workspace-theme="dark"] .admin-pages-theme .text-slate-500,
            body[data-workspace-theme="dark"] .admin-pages-theme .text-slate-500,
            [data-workspace-theme="dark"] .admin-pages-theme .text-slate-500 {
                color: #aab8c5 !important;
            }

            /* DARK MODE: table headers */
            html[data-workspace-theme="dark"] .admin-pages-theme .bg-slate-50,
            body[data-workspace-theme="dark"] .admin-pages-theme .bg-slate-50,
            [data-workspace-theme="dark"] .admin-pages-theme .bg-slate-50 {
                background-color: #1d2b2e !important;
            }

            /* DARK MODE: borders and table dividers */
            html[data-workspace-theme="dark"] .admin-pages-theme .border-slate-100,
            body[data-workspace-theme="dark"] .admin-pages-theme .border-slate-100,
            [data-workspace-theme="dark"] .admin-pages-theme .border-slate-100,
            html[data-workspace-theme="dark"] .admin-pages-theme .border-slate-200,
            body[data-workspace-theme="dark"] .admin-pages-theme .border-slate-200,
            [data-workspace-theme="dark"] .admin-pages-theme .border-slate-200 {
                border-color: rgba(255,255,255,0.10) !important;
            }

            html[data-workspace-theme="dark"] .admin-pages-theme .divide-slate-100 > :not([hidden]) ~ :not([hidden]),
            body[data-workspace-theme="dark"] .admin-pages-theme .divide-slate-100 > :not([hidden]) ~ :not([hidden]),
            [data-workspace-theme="dark"] .admin-pages-theme .divide-slate-100 > :not([hidden]) ~ :not([hidden]) {
                border-color: rgba(255,255,255,0.10) !important;
            }

            /* DARK MODE: table row hover */
            html[data-workspace-theme="dark"] .admin-pages-theme .hover\\:bg-slate-50:hover,
            body[data-workspace-theme="dark"] .admin-pages-theme .hover\\:bg-slate-50:hover,
            [data-workspace-theme="dark"] .admin-pages-theme .hover\\:bg-slate-50:hover {
                background-color: rgba(255,255,255,0.04) !important;
            }

            /* DARK MODE: edit modal */
            html[data-workspace-theme="dark"] .admin-pages-theme .admin-edit-modal,
            body[data-workspace-theme="dark"] .admin-pages-theme .admin-edit-modal,
            [data-workspace-theme="dark"] .admin-pages-theme .admin-edit-modal {
                background-color: #172326 !important;
                border-color: rgba(255,255,255,0.10) !important;
                color: #f4f6f7 !important;
            }

            /* DARK MODE: form labels */
            html[data-workspace-theme="dark"] .admin-pages-theme label,
            body[data-workspace-theme="dark"] .admin-pages-theme label,
            [data-workspace-theme="dark"] .admin-pages-theme label {
                color: #cbd5e1;
            }

            /* LIGHT MODE: explicitly preserve white surfaces */
            html[data-workspace-theme="light"] .admin-pages-theme .admin-panel,
            body[data-workspace-theme="light"] .admin-pages-theme .admin-panel,
            [data-workspace-theme="light"] .admin-pages-theme .admin-panel {
                background-color: #ffffff !important;
                border-color: #e2e8f0 !important;
                color: #172033 !important;
            }

            html[data-workspace-theme="light"] .admin-pages-theme .admin-input,
            body[data-workspace-theme="light"] .admin-pages-theme .admin-input,
            [data-workspace-theme="light"] .admin-pages-theme .admin-input {
                background-color: #ffffff !important;
                color: #172033 !important;
                border-color: #e2e8f0 !important;
            }

            html[data-workspace-theme="light"] .admin-pages-theme .admin-secondary,
            body[data-workspace-theme="light"] .admin-pages-theme .admin-secondary,
            [data-workspace-theme="light"] .admin-pages-theme .admin-secondary {
                background-color: #ffffff !important;
                color: #475569 !important;
                border-color: #e2e8f0 !important;
            }
        `}</style>
    );
}

function PageHeading({ title, description, action }) {
    return (
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                    {title}
                </h1>
                <p className="mt-1 text-sm text-slate-500">{description}</p>
            </div>
            {action}
        </div>
    );
}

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
            setError(err.response?.data?.message || `Unable to load ${endpoint}.`);
        } finally {
            setLoading(false);
        }
    }, [endpoint, key]);

    useEffect(() => {
        load();
    }, [load]);

    return { data, setData, loading, error, load };
}

function Notice({ error, message }) {
    if (!error && !message) return null;

    return (
        <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
            {error || message}
        </div>
    );
}

function TableShell({ children, loading, error, empty }) {
    return (
        <div className={`${panel} overflow-hidden`}>
            {loading ? (
                <div className="p-10 text-center text-sm text-slate-500">
                    Loading...
                </div>
            ) : error ? (
                <div className="p-10 text-center text-sm text-red-600">
                    {error}
                </div>
            ) : (
                children || (
                    <div className="p-10 text-center text-sm text-slate-500">
                        {empty || "No records found."}
                    </div>
                )
            )}
        </div>
    );
}

function SearchBox({ value, onChange, placeholder = "Search..." }) {
    return (
        <div className="relative w-full sm:max-w-xs">
            <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
            />
            <input
                className={`${input} pl-9`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}

/* ADMIN OVERVIEW */
export function AdminOverview() {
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
            setError(err.response?.data?.message || "Unable to load overview.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const cards = [
        { label: "Users", value: data?.stats?.users, icon: Users },
        { label: "Live services", value: data?.stats?.services, icon: Layers3 },
        { label: "Open projects", value: data?.stats?.projects, icon: BriefcaseBusiness },
        { label: "Open reports", value: data?.stats?.reports, icon: Flag }
    ];

    return (
        <div className="admin-pages-theme">
            <AdminThemeStyles />

            <PageHeading
                title="Admin overview"
                description="Manage your SkillSpace community."
                action={
                    <button className={secondary} onClick={load}>
                        <RefreshCw size={15} /> Refresh
                    </button>
                }
            />

            {error && <Notice error={error} />}

            {loading ? (
                <div className={`${panel} p-10 text-center text-slate-500`}>
                    Loading dashboard...
                </div>
            ) : (
                <>
                    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {cards.map(({ label, value, icon: Icon }) => (
                            <div
                                key={label}
                                className={`${panel} cursor-default p-5 transition duration-200 hover:-translate-y-1 hover:border-[#20b6a9]/50 hover:shadow-md`}
                            >
                                <div className="flex items-center justify-between text-sm text-slate-500">
                                    {label}
                                    <Icon size={19} className="text-[#20b6a9]" />
                                </div>

                                <p className="mt-4 text-3xl font-bold text-[#20b6a9]">
                                    {value ?? 0}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="grid gap-5 xl:grid-cols-2">
                        <section className={panel}>
                            <div className="border-b border-slate-100 px-5 py-4 font-semibold">
                                Recent users
                            </div>

                            <div className="divide-y divide-slate-100">
                                {(data?.recentUsers || []).map((u) => (
                                    <div key={u.id} className="flex items-center justify-between gap-3 px-5 py-4">
                                        <div>
                                            <p className="font-medium text-slate-800">
                                                {u.full_name || u.email}
                                            </p>
                                            <p className="text-xs text-slate-500">{u.email}</p>
                                        </div>
                                        {badge(u.role)}
                                    </div>
                                ))}

                                {!data?.recentUsers?.length && (
                                    <p className="p-5 text-sm text-slate-500">No users yet.</p>
                                )}
                            </div>

                            <div className="border-t border-slate-100 px-5 py-3">
                                <Link className="text-sm font-semibold text-[#168f86]" to="/admin/users">
                                    Manage users →
                                </Link>
                            </div>
                        </section>

                        <section className={panel}>
                            <div className="border-b border-slate-100 px-5 py-4 font-semibold">
                                Recent reports
                            </div>

                            <div className="divide-y divide-slate-100">
                                {(data?.recentReports || []).map((r) => (
                                    <div key={r.id} className="flex items-center justify-between gap-3 px-5 py-4">
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-slate-800">
                                                {r.concern_type || "Community report"}
                                            </p>
                                            <p className="truncate text-xs text-slate-500">
                                                {r.description}
                                            </p>
                                        </div>
                                        {badge(r.status)}
                                    </div>
                                ))}

                                {!data?.recentReports?.length && (
                                    <p className="p-5 text-sm text-slate-500">No reports submitted.</p>
                                )}
                            </div>

                            <div className="border-t border-slate-100 px-5 py-3">
                                <Link className="text-sm font-semibold text-[#168f86]" to="/admin/reports">
                                    Review reports →
                                </Link>
                            </div>
                        </section>
                    </div>
                </>
            )}
        </div>
    );
}

/* USERS */
export function AdminUsers() {
    const { data, loading, error, load } = useAdminData("users", "users");
    const [search, setSearch] = useState("");
    const [notice, setNotice] = useState("");
    const [problem, setProblem] = useState("");
    const [editing, setEditing] = useState(null);
    const [busy, setBusy] = useState(false);
    const { user } = useAuth();

    const filtered = data.filter((u) =>
        `${u.full_name || ""} ${u.email}`.toLowerCase().includes(search.toLowerCase())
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
            setProblem(err.response?.data?.message || "Unable to update user.");
        } finally {
            setBusy(false);
        }
    };

    const toggle = async (u) => {
        setProblem("");
        setNotice("");

        try {
            await api.patch(`/admin/users/${u.id}`, { is_active: !u.is_active });
            setNotice(`Account ${u.is_active ? "deactivated" : "reactivated"}.`);
            await load();
        } catch (err) {
            setProblem(err.response?.data?.message || "Unable to update account.");
        }
    };

    return (
        <div className="admin-pages-theme">
            <AdminThemeStyles />

            <PageHeading
                title="Users"
                description="Manage SkillSpace community accounts."
                action={<button className={secondary} onClick={load}><RefreshCw size={15} /> Refresh</button>}
            />

            <Notice error={problem || error} message={notice} />

            <div className="mb-4">
                <SearchBox value={search} onChange={setSearch} placeholder="Search name or email..." />
            </div>

            <TableShell loading={loading} error={error} empty="No users match your search.">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="admin-table-head bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                {["User", "Email", "Role", "Status", "Joined", "Action"].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((u) => (
                                <tr key={u.id} className="admin-table-row">
                                    <td className="px-5 py-4 font-semibold text-slate-800">
                                        {u.full_name || "No name"}
                                    </td>
                                    <td className="px-5 py-4 text-slate-600">{u.email}</td>
                                    <td className="px-5 py-4">{badge(u.role)}</td>
                                    <td className="px-5 py-4">
                                        {badge(Number(u.is_active) ? "active" : "inactive")}
                                    </td>
                                    <td className="px-5 py-4 text-slate-500">
                                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex gap-2">
                                            <button className={secondary} onClick={() => setEditing({ ...u })}>
                                                Edit
                                            </button>

                                            {u.role !== "admin" && (
                                                <button className={secondary} onClick={() => toggle(u)}>
                                                    {Number(u.is_active) ? "Deactivate" : "Activate"}
                                                </button>
                                            )}

                                            {Number(u.id) === Number(user?.id) && (
                                                <span className="self-center text-xs text-slate-400">You</span>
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
                    <div className="admin-edit-modal w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl">
                        <h2 className="text-lg font-bold">Edit user</h2>

                        <label className="mt-4 block text-sm font-medium">Full name</label>
                        <input
                            className={`${input} mt-1`}
                            value={editing.full_name || ""}
                            onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                        />

                        <label className="mt-4 block text-sm font-medium">Email</label>
                        <input
                            className={`${input} mt-1`}
                            type="email"
                            value={editing.email || ""}
                            onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                        />

                        <div className="mt-6 flex justify-end gap-2">
                            <button className={secondary} onClick={() => setEditing(null)}>Cancel</button>
                            <button className={button} disabled={busy} onClick={save}>
                                <Save size={15} /> Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* SERVICES */
export function AdminServices() {
    const { data, loading, error, load } = useAdminData("services", "services");
    const [search, setSearch] = useState("");
    const [problem, setProblem] = useState("");
    const [notice, setNotice] = useState("");

    const filtered = data.filter((s) =>
        `${s.title} ${s.provider_name || ""} ${s.provider_email || ""}`.toLowerCase().includes(search.toLowerCase())
    );

    const change = async (s, status) => {
        try {
            await api.patch(`/admin/services/${s.id}/status`, { status });
            setNotice("Service status updated.");
            setProblem("");
            await load();
        } catch (e) {
            setProblem(e.response?.data?.message || "Unable to update service.");
        }
    };

    return (
        <div className="admin-pages-theme">
            <AdminThemeStyles />

            <PageHeading
                title="Services"
                description="Keep service listings clear and relevant."
                action={<button className={secondary} onClick={load}><RefreshCw size={15} /> Refresh</button>}
            />

            <Notice error={problem || error} message={notice} />

            <div className="mb-4">
                <SearchBox value={search} onChange={setSearch} placeholder="Search service or provider..." />
            </div>

            <TableShell loading={loading} error={error} empty="No services found.">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="admin-table-head bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                {["Service", "Offered by", "Rate", "Status", "Action"].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((s) => (
                                <tr key={s.id} className="admin-table-row">
                                    <td className="px-5 py-4 font-semibold text-slate-800">{s.title}</td>
                                    <td className="px-5 py-4 text-slate-600">{s.provider_name || s.provider_email || "Unknown"}</td>
                                    <td className="px-5 py-4 text-slate-600">₱{Number(s.service_rate || 0).toLocaleString()}</td>
                                    <td className="px-5 py-4">{badge(s.status)}</td>
                                    <td className="px-5 py-4">
                                        <button className={secondary} onClick={() => change(s, s.status === "active" ? "inactive" : "active")}>
                                            {s.status === "active" ? "Deactivate" : "Reactivate"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableShell>
        </div>
    );
}

/* PROJECTS */
export function AdminProjects() {
    const { data, loading, error, load } = useAdminData("projects", "projects");
    const [search, setSearch] = useState("");
    const [problem, setProblem] = useState("");
    const [notice, setNotice] = useState("");

    const filtered = data.filter((p) =>
        `${p.title} ${p.owner_name || ""} ${p.owner_email || ""}`.toLowerCase().includes(search.toLowerCase())
    );

    const change = async (p, status) => {
        try {
            await api.patch(`/admin/projects/${p.id}/status`, { status });
            setNotice("Project status updated.");
            setProblem("");
            await load();
        } catch (e) {
            setProblem(e.response?.data?.message || "Unable to update project.");
        }
    };

    return (
        <div className="admin-pages-theme">
            <AdminThemeStyles />

            <PageHeading
                title="Projects"
                description="View and moderate project posts across the community."
                action={<button className={secondary} onClick={load}><RefreshCw size={15} /> Refresh</button>}
            />

            <Notice error={problem || error} message={notice} />

            <div className="mb-4">
                <SearchBox value={search} onChange={setSearch} placeholder="Search project or owner..." />
            </div>

            <TableShell loading={loading} error={error} empty="No projects found.">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="admin-table-head bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                {["Project", "Posted by", "Budget", "Deadline", "Status", "Action"].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((p) => (
                                <tr key={p.id} className="admin-table-row">
                                    <td className="px-5 py-4 font-semibold text-slate-800">{p.title}</td>
                                    <td className="px-5 py-4 text-slate-600">{p.owner_name || p.owner_email || "Unknown"}</td>
                                    <td className="px-5 py-4 text-slate-600">{p.budget == null ? "—" : `₱${Number(p.budget).toLocaleString()}`}</td>
                                    <td className="px-5 py-4 text-slate-500">{p.deadline ? new Date(p.deadline).toLocaleDateString() : "—"}</td>
                                    <td className="px-5 py-4">{badge(p.status)}</td>
                                    <td className="px-5 py-4">
                                        <button className={secondary} onClick={() => change(p, p.status === "open" ? "cancelled" : "open")}>
                                            {p.status === "open" ? "Close" : "Reopen"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableShell>
        </div>
    );
}

/* REPORTS */
export function AdminReports() {
    const { data, loading, error, load } = useAdminData("reports", "reports");
    const [problem, setProblem] = useState("");
    const [notice, setNotice] = useState("");

    const change = async (r, status) => {
        try {
            await api.patch(`/admin/reports/${r.id}/status`, { status });
            setNotice("Report status updated.");
            setProblem("");
            await load();
        } catch (e) {
            setProblem(e.response?.data?.message || "Unable to update report.");
        }
    };

    return (
        <div className="admin-pages-theme">
            <AdminThemeStyles />

            <PageHeading
                title="Reports"
                description="Review content flagged by the community."
                action={<button className={secondary} onClick={load}><RefreshCw size={15} /> Refresh</button>}
            />

            <Notice error={problem || error} message={notice} />

            <TableShell loading={loading} error={error} empty="No reports have been submitted.">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-sm">
                        <thead className="admin-table-head bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                {["Reported item / concern", "Reporter", "Reported user", "Description", "Status", "Action"].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {data.map((r) => (
                                <tr key={r.id} className="admin-table-row">
                                    <td className="px-5 py-4 font-semibold text-slate-800">{r.concern_type || "Community report"}</td>
                                    <td className="px-5 py-4">{r.reporter_name || r.reporter_email || r.reporter_id}</td>
                                    <td className="px-5 py-4">{r.reported_name || r.reported_email || "—"}</td>
                                    <td className="max-w-xs px-5 py-4 text-slate-600">{r.description}</td>
                                    <td className="px-5 py-4">{badge(r.status)}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex flex-wrap gap-2">
                                            <button className={secondary} onClick={() => change(r, "reviewed")}>Review</button>
                                            <button className={button} onClick={() => change(r, "resolved")}>Resolve</button>
                                            <button className={secondary} onClick={() => change(r, "dismissed")}>Dismiss</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableShell>
        </div>
    );
}

/* REVIEWS */
export function AdminReviews() {
    const { data, loading, error, load } = useAdminData("reviews", "reviews");
    const [problem, setProblem] = useState("");
    const [notice, setNotice] = useState("");

    const remove = async (r) => {
        if (!window.confirm("Delete this review permanently?")) return;

        try {
            await api.delete(`/admin/reviews/${r.id}`);
            setNotice("Review deleted.");
            setProblem("");
            await load();
        } catch (e) {
            setProblem(e.response?.data?.message || "Unable to delete review.");
        }
    };

    return (
        <div className="admin-pages-theme">
            <AdminThemeStyles />

            <PageHeading
                title="Reviews"
                description="Browse ratings and community feedback."
                action={<button className={secondary} onClick={load}><RefreshCw size={15} /> Refresh</button>}
            />

            <Notice error={problem || error} message={notice} />

            <TableShell loading={loading} error={error} empty="No reviews have been submitted.">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-sm">
                        <thead className="admin-table-head bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                {["Reviewer", "Reviewed user", "Rating", "Feedback", "Date", "Action"].map((x) => (
                                    <th key={x} className="px-5 py-4">{x}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {data.map((r) => (
                                <tr key={r.id} className="admin-table-row">
                                    <td className="px-5 py-4">{r.reviewer_name || r.reviewer_email || "Unknown"}</td>
                                    <td className="px-5 py-4">{r.reviewed_name || r.reviewed_email || "Unknown"}</td>
                                    <td className="px-5 py-4 font-semibold">{r.rating} / 5</td>
                                    <td className="max-w-xs px-5 py-4 text-slate-600">{r.feedback || "No written feedback"}</td>
                                    <td className="px-5 py-4 text-slate-500">{r.created_at ? new Date(r.created_at).toLocaleDateString() : "—"}</td>
                                    <td className="px-5 py-4">
                                        <button
                                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                                            onClick={() => remove(r)}
                                        >
                                            <Trash2 size={14} /> Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableShell>
        </div>
    );
}

/* SETTINGS */
export function AdminSettings() {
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
            .then((r) => setForm((f) => ({ ...f, ...r.data.settings })))
            .catch((e) => setError(e.response?.data?.message || "Unable to load settings."))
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
            setError(e.response?.data?.message || "Unable to save settings.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="admin-pages-theme">
            <AdminThemeStyles />

            <PageHeading title="Settings" description="Manage the essentials for your platform." />
            <Notice error={error} message={notice} />

            <form onSubmit={save} className={`${panel} max-w-3xl p-6 md:p-8`}>
                <h2 className="text-lg font-bold">Platform</h2>
                <p className="mb-6 mt-1 text-sm text-slate-500">These details are stored in your database.</p>

                <label className="mb-2 block text-sm font-medium">Website name</label>
                <input
                    className={`${input} mb-5`}
                    value={form.website_name || ""}
                    onChange={(e) => setForm({ ...form, website_name: e.target.value })}
                    disabled={loading}
                />

                <label className="mb-2 block text-sm font-medium">Support email</label>
                <input
                    className={`${input} mb-6`}
                    type="email"
                    value={form.support_email || ""}
                    onChange={(e) => setForm({ ...form, support_email: e.target.value })}
                    disabled={loading}
                />

                <button className={button} disabled={busy || loading}>
                    <Save size={16} />
                    {busy ? "Saving..." : "Save changes"}
                </button>
            </form>
        </div>
    );
}

/* ADMIN ACCOUNT */
export function AdminAccount() {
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
            .catch((e) => setError(e.response?.data?.message || "Unable to load account."))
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
            setError(e.response?.data?.message || "Unable to update account.");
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
            setPassword({ current_password: "", new_password: "" });
            logout();
            window.location.href = "/login";
        } catch (e) {
            setError(e.response?.data?.message || "Unable to change password.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="admin-pages-theme">
            <AdminThemeStyles />

            <PageHeading
                title="Administrator"
                description="Manage your authorized SkillSpace account."
            />

            <Notice error={error} message={notice} />

            <form onSubmit={save} className={`${panel} mb-5 max-w-3xl p-6 md:p-8`}>
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-lg font-bold">Account details</h2>
                    {badge("admin")}
                </div>

                <label className="mb-2 block text-sm font-medium">Name</label>
                <input
                    className={`${input} mb-5`}
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    disabled={loading}
                />

                <label className="mb-2 block text-sm font-medium">Email</label>
                <input
                    className={`${input} mb-5`}
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    disabled={loading}
                />

                <p className="mb-6 text-sm text-slate-500">
                    Role: Administrator · authorized account
                </p>

                <button className={button} disabled={busy || loading}>
                    <Save size={16} /> Save changes
                </button>
            </form>

            <form onSubmit={changePassword} className={`${panel} max-w-3xl p-6 md:p-8`}>
                <h2 className="text-lg font-bold">Password</h2>
                <p className="mb-6 mt-1 text-sm text-slate-500">
                    Use a unique password for admin access.
                </p>

                <label className="mb-2 block text-sm font-medium">Current password</label>
                <input
                    className={`${input} mb-5`}
                    type="password"
                    autoComplete="current-password"
                    value={password.current_password}
                    onChange={(e) => setPassword({ ...password, current_password: e.target.value })}
                    required
                />

                <label className="mb-2 block text-sm font-medium">New password</label>
                <input
                    className={`${input} mb-6`}
                    type="password"
                    minLength={8}
                    autoComplete="new-password"
                    value={password.new_password}
                    onChange={(e) => setPassword({ ...password, new_password: e.target.value })}
                    required
                />

                <button className={button} disabled={busy}>Change password</button>
            </form>
        </div>
    );
}