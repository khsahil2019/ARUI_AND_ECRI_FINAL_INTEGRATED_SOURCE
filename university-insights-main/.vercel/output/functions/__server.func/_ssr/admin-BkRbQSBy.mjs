import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as FileText, C as LogOut, E as LockOpen, H as FileCheckCorner, M as Key, U as Eye, W as EyeOff, bt as ArrowLeft, d as ShieldCheck, f as ShieldAlert, ft as Building2, g as RefreshCw, it as CircleCheck, j as Layers, m as Search, q as Database, r as Users, rt as CirclePlus, ut as ChartColumn, w as LogIn } from "../_libs/lucide-react.mjs";
import { b as useLogin, i as Wordmark, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel, r as PanelHeader } from "./panel-DSIrNeT6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-BkRbQSBy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ADMIN_TOKEN_KEY = "arui.admin_token";
function AdminPage() {
	const navigate = useNavigate();
	const login = useLogin();
	const [adminToken, setAdminToken] = (0, import_react.useState)(() => {
		if (typeof window !== "undefined") return window.localStorage.getItem(ADMIN_TOKEN_KEY);
		return null;
	});
	const [adminEmail, setAdminEmail] = (0, import_react.useState)("");
	const [adminPassword, setAdminPassword] = (0, import_react.useState)("");
	const [showAdminPassword, setShowAdminPassword] = (0, import_react.useState)(false);
	const [adminAuthError, setAdminAuthError] = (0, import_react.useState)(null);
	const [adminAuthPending, setAdminAuthPending] = (0, import_react.useState)(false);
	const [activeTab, setActiveTab] = (0, import_react.useState)("users");
	const [methodologyEngine, setMethodologyEngine] = (0, import_react.useState)("ecri");
	const [users, setUsers] = (0, import_react.useState)([]);
	const [stats, setStats] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [searchTerm, setSearchTerm] = (0, import_react.useState)("");
	const [showCreateModal, setShowCreateModal] = (0, import_react.useState)(false);
	const [resetTargetUser, setResetTargetUser] = (0, import_react.useState)(null);
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [showResetPassword, setShowResetPassword] = (0, import_react.useState)(false);
	const [showNewUserPassword, setShowNewUserPassword] = (0, import_react.useState)(false);
	const [statusMsg, setStatusMsg] = (0, import_react.useState)(null);
	const [tables, setTables] = (0, import_react.useState)([]);
	const [selectedTable, setSelectedTable] = (0, import_react.useState)("users");
	const [tableData, setTableData] = (0, import_react.useState)(null);
	const [tableLoading, setTableLoading] = (0, import_react.useState)(false);
	const [tableOffset, setTableOffset] = (0, import_react.useState)(0);
	const [newUser, setNewUser] = (0, import_react.useState)({
		name: "",
		email: "",
		password: "",
		role: "INSTITUTION_ADMIN",
		institutionName: "",
		state: "Karnataka",
		district: "Bengaluru Urban"
	});
	const getBaseUrl = () => {
		if (typeof window !== "undefined") {
			if (window.location.port === "8080" || window.location.port === "5173" || window.location.port === "3000") return `${window.location.protocol}//${window.location.hostname}:4000`;
			return window.location.origin;
		}
		return "http://localhost:4000";
	};
	const getAuthHeaders = () => {
		const token = adminToken || (typeof window !== "undefined" ? window.localStorage.getItem(ADMIN_TOKEN_KEY) : null);
		return {
			"Content-Type": "application/json",
			...token ? { Authorization: `Bearer ${token}` } : {}
		};
	};
	const handleAdminLogin = async (e) => {
		e.preventDefault();
		setAdminAuthError(null);
		setAdminAuthPending(true);
		try {
			const root = getBaseUrl();
			const res = await fetch(`${root}/api/v1/admin/login`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					email: adminEmail.trim(),
					password: adminPassword.trim()
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Invalid Super Admin credentials.");
			window.localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
			setAdminToken(data.token);
			setStatusMsg({
				type: "success",
				text: "Super Admin authorized successfully."
			});
		} catch (err) {
			setAdminAuthError(err instanceof Error ? err.message : "Authentication failed.");
		} finally {
			setAdminAuthPending(false);
		}
	};
	const handleAdminLogout = () => {
		window.localStorage.removeItem(ADMIN_TOKEN_KEY);
		setAdminToken(null);
		setStatusMsg(null);
	};
	const loadData = async () => {
		if (!adminToken) return;
		setLoading(true);
		try {
			const root = getBaseUrl();
			const headers = getAuthHeaders();
			const [usersRes, statsRes, tablesRes] = await Promise.all([
				fetch(`${root}/api/v1/admin/users`, { headers }).then((r) => {
					if (r.status === 401 || r.status === 403) {
						handleAdminLogout();
						throw new Error("Admin session expired. Please re-authenticate.");
					}
					return r.json();
				}),
				fetch(`${root}/api/v1/admin/stats`, { headers }).then((r) => r.json()),
				fetch(`${root}/api/v1/admin/tables`, { headers }).then((r) => r.json()).catch(() => ({ tables: [] }))
			]);
			if (usersRes.users) setUsers(usersRes.users);
			if (statsRes) setStats(statsRes);
			if (tablesRes.tables) setTables(tablesRes.tables);
		} catch (e) {
			console.error("Failed to load admin data:", e);
			const msg = e instanceof Error ? e.message : "Error loading admin data";
			if (msg.includes("expired")) setAdminAuthError(msg);
		} finally {
			setLoading(false);
		}
	};
	const loadTableData = async (tableName, offset = 0) => {
		if (!adminToken) return;
		setTableLoading(true);
		try {
			const root = getBaseUrl();
			const headers = getAuthHeaders();
			const res = await fetch(`${root}/api/v1/admin/tables/${tableName}?limit=50&offset=${offset}`, { headers });
			if (!res.ok) throw new Error("Failed to load table data");
			const data = await res.json();
			setTableData(data);
			setTableOffset(offset);
		} catch (err) {
			console.error(`Error loading table ${tableName}:`, err);
		} finally {
			setTableLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		if (adminToken) loadData();
	}, [adminToken]);
	(0, import_react.useEffect)(() => {
		if (adminToken && activeTab === "database" && selectedTable) loadTableData(selectedTable, 0);
	}, [
		adminToken,
		activeTab,
		selectedTable
	]);
	const handleInstantLogin = async (user) => {
		const pass = window.prompt(`Enter password to sign in as ${user.email}:`);
		if (!pass) return;
		try {
			setStatusMsg({
				type: "success",
				text: `Signing in as ${user.email}…`
			});
			const session = await login.mutateAsync({
				email: user.email,
				password: pass.trim()
			});
			if (session) navigate({ to: session.user.role === "assessor" ? "/assessor" : "/overview" });
		} catch {
			setStatusMsg({
				type: "error",
				text: `Sign-in failed. Please verify password or use 'Reset Password' to set a new password.`
			});
		}
	};
	const handleResetPassword = async (e) => {
		e.preventDefault();
		if (!resetTargetUser || !newPassword) return;
		try {
			const root = getBaseUrl();
			const headers = getAuthHeaders();
			const res = await fetch(`${root}/api/v1/admin/users/reset-password`, {
				method: "POST",
				headers,
				body: JSON.stringify({
					userId: resetTargetUser.id,
					newPassword: newPassword.trim()
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Password reset failed");
			setStatusMsg({
				type: "success",
				text: `Password successfully updated for ${resetTargetUser.email}!`
			});
			setResetTargetUser(null);
			setNewPassword("");
		} catch (e) {
			setStatusMsg({
				type: "error",
				text: e instanceof Error ? e.message : "Password reset failed"
			});
		}
	};
	const handleCreateUser = async (e) => {
		e.preventDefault();
		try {
			const root = getBaseUrl();
			const headers = getAuthHeaders();
			const res = await fetch(`${root}/api/v1/admin/users`, {
				method: "POST",
				headers,
				body: JSON.stringify(newUser)
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Failed to create user");
			setStatusMsg({
				type: "success",
				text: `User ${newUser.email} created with assessment!`
			});
			setShowCreateModal(false);
			setNewUser({
				name: "",
				email: "",
				password: "",
				role: "INSTITUTION_ADMIN",
				institutionName: "",
				state: "Karnataka",
				district: "Bengaluru Urban"
			});
			loadData();
		} catch (e) {
			setStatusMsg({
				type: "error",
				text: e instanceof Error ? e.message : "Failed to create user"
			});
		}
	};
	const filteredUsers = users.filter((u) => {
		const q = searchTerm.toLowerCase();
		return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q) || u.institutionName.toLowerCase().includes(q);
	});
	if (!adminToken) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground flex flex-col justify-between",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "border-b border-border bg-card/60 px-6 py-4 md:px-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "text-xs text-muted-foreground hover:text-foreground font-medium flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-3.5" }), " Back to Main Portal"]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					tone: "card",
					className: "p-8 shadow-raised border-border",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-12 items-center justify-center rounded-full bg-navy/10 text-navy mb-5 mx-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center mb-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "eyebrow",
									children: "Restricted Surface"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "font-serif text-2xl font-medium text-foreground mt-1.5",
									children: "Super Admin Authentication"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1.5",
									children: "Protected system console for registry maintenance, credentials and PostgreSQL access."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleAdminLogin,
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5",
									children: "Admin Email / ID"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									required: true,
									autoComplete: "email",
									value: adminEmail,
									onChange: (e) => setAdminEmail(e.target.value),
									placeholder: "admin@arui.org",
									className: "w-full rounded-md border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold uppercase tracking-wider text-muted-foreground",
										children: "Admin Password"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setShowAdminPassword(!showAdminPassword),
										className: "text-xs text-navy hover:underline flex items-center gap-1 cursor-pointer",
										children: [showAdminPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" }), showAdminPassword ? "Hide" : "Show"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: showAdminPassword ? "text" : "password",
										required: true,
										autoComplete: "current-password",
										value: adminPassword,
										onChange: (e) => setAdminPassword(e.target.value),
										placeholder: "••••••••",
										className: "w-full rounded-md border border-input bg-background px-3.5 py-2.5 pr-10 text-sm text-foreground focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowAdminPassword(!showAdminPassword),
										className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer",
										tabIndex: -1,
										children: showAdminPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" })
									})]
								})] }),
								adminAuthError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-md border border-rose-300 bg-rose-50 p-3 text-xs text-rose-700 font-medium flex items-center gap-2 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: adminAuthError })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: adminAuthPending,
									className: "mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-navy text-[14px] font-semibold text-primary-foreground shadow-raised transition-colors hover:bg-navy-deep disabled:opacity-60",
									children: [adminAuthPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-4 animate-spin mr-1" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "size-4" }), "Unlock Super Admin Panel"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Authorized personnel only · All operations logged in PostgreSQL audit vault" })
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-border py-4 text-center text-xs text-muted-foreground",
				children: "© 2026 AI Resilient University Index · Super Admin Console"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "border-b border-border bg-card/60 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden sm:flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground/40",
								children: "/"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: "teal",
								dot: true,
								children: "Super Admin Authenticated"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: loadData,
								disabled: loading,
								className: "inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-ivory-deep cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: cn("size-3.5 text-muted-foreground", loading && "animate-spin") }), "Refresh"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/",
								className: "inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-ivory-deep",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-3.5 text-muted-foreground" }), "Main Portal"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleAdminLogout,
								className: "inline-flex h-9 items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-3 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-300 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-3.5" }), " Lock Console"]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, { children: [
				statusMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: cn("mb-6 flex items-center justify-between rounded-lg p-4 text-xs font-medium border", statusMsg.type === "success" ? "border-teal/30 bg-teal/10 text-teal-900 dark:text-teal-200" : "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/50 dark:text-rose-200"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusMsg.text }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setStatusMsg(null),
						className: "ml-4 font-bold text-muted-foreground hover:text-foreground cursor-pointer",
						children: "✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
					eyebrow: "System Administration & Data Registry",
					title: "ARUI Management & Database Explorer",
					lede: "Inspect user credentials, live response counts on the 143 metrics, institutional baselines, and directly query all 26 authoritative PostgreSQL tables.",
					meta: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
						tone: "teal",
						dot: true,
						children: "Live PostgreSQL Registry · v4.0"
					})
				}),
				stats && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							tone: "card",
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold uppercase tracking-wider",
									children: "Universities"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "size-4 text-navy" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 text-2xl font-semibold text-foreground",
								children: stats.institutions
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							tone: "card",
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold uppercase tracking-wider",
									children: "Users"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-4 text-navy" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 text-2xl font-semibold text-foreground",
								children: stats.users
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							tone: "card",
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold uppercase tracking-wider",
									children: "Assessments"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-4 text-navy" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 text-2xl font-semibold text-foreground",
								children: stats.assessments
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							tone: "card",
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold uppercase tracking-wider",
									children: "Responses"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 text-teal" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 text-2xl font-semibold text-foreground",
								children: stats.answeredResponses
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							tone: "card",
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold uppercase tracking-wider",
									children: "Evidence Files"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheckCorner, { className: "size-4 text-amber-600 dark:text-amber-400" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 text-2xl font-semibold text-foreground",
								children: stats.evidenceItems
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							tone: "card",
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold uppercase tracking-wider",
									children: "Score Runs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "size-4 text-navy" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 text-2xl font-semibold text-foreground",
								children: stats.scoreRuns
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 flex items-center gap-8 border-b border-border text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("users"),
							className: cn("flex items-center gap-2 border-b-2 pb-3 font-medium transition-colors cursor-pointer", activeTab === "users" ? "border-navy text-navy font-semibold" : "border-transparent text-muted-foreground hover:text-foreground"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-4" }),
								"Users & Work Progress (",
								users.length,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("database"),
							className: cn("flex items-center gap-2 border-b-2 pb-3 font-medium transition-colors cursor-pointer", activeTab === "database" ? "border-navy text-navy font-semibold" : "border-transparent text-muted-foreground hover:text-foreground"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "size-4" }),
								"PostgreSQL Tables (",
								tables.length || 26,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("methodology"),
							className: cn("flex items-center gap-2 border-b-2 pb-3 font-medium transition-colors cursor-pointer", activeTab === "methodology" ? "border-navy text-navy font-semibold" : "border-transparent text-muted-foreground hover:text-foreground"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "size-4" }), "143-Metric Registry Overview"]
						})
					]
				}),
				activeTab === "users" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-6 flex flex-wrap items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "Filter users by name, email, role...",
								value: searchTerm,
								onChange: (e) => setSearchTerm(e.target.value),
								className: "w-80 rounded-md border border-input bg-background py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowCreateModal(true),
							className: "inline-flex h-9 items-center gap-2 rounded-md bg-navy px-4 text-xs font-medium text-primary-foreground shadow-raised transition-colors hover:bg-navy-deep cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlus, { className: "size-3.5" }), "Create New User"]
						})]
					}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-center p-16 text-sm text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-5 animate-spin mr-2 text-navy" }), "Loading users..."]
					}) : filteredUsers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						tone: "muted",
						className: "p-12 text-center text-sm text-muted-foreground",
						children: [
							"No users found matching \"",
							searchTerm,
							"\""
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 gap-6 lg:grid-cols-2",
						children: filteredUsers.map((user) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							tone: "card",
							className: "p-6 transition-all hover:border-navy/40",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-start justify-between",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-serif text-lg font-medium text-foreground",
											children: user.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
											tone: user.role === "SUPER_ADMIN" ? "teal" : user.role === "ASSESSOR" ? "amber" : "blue",
											children: user.role
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1.5 flex items-center gap-2 text-xs text-muted-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono text-foreground/80",
												children: user.email
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: user.institutionName })
										]
									})] })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 rounded-lg border border-border bg-ivory-deep/40 p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "size-3.5 text-navy" }), " Work Done Across 143 Metrics"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-3 gap-3 text-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-md bg-card p-3 border border-border",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[11px] text-muted-foreground",
														children: "Answered Metrics"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-1 text-base font-semibold text-foreground",
														children: [user.workProgress.answeredResponses, " / 143"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-md bg-card p-3 border border-border",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[11px] text-muted-foreground",
														children: "Evidence Uploads"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-1 text-base font-semibold text-foreground",
														children: user.workProgress.evidenceSubmitted
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-md bg-card p-3 border border-border",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[11px] text-muted-foreground",
														children: "Index Score"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-1 text-base font-semibold text-teal",
														children: user.workProgress.latestScore
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex items-center justify-between text-[11px] text-muted-foreground border-t border-border/60 pt-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Stage:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-foreground capitalize",
													children: user.assessmentStage
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Status:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-foreground",
													children: user.assessmentStatus
												})
											] })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 flex items-center justify-between border-t border-border pt-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setResetTargetUser(user);
											setNewPassword("");
										},
										className: "inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "size-3.5" }), "Reset Password"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleInstantLogin(user),
										className: "inline-flex h-8 items-center gap-1.5 rounded-md bg-navy px-3 text-xs font-medium text-primary-foreground shadow-raised transition-colors hover:bg-navy-deep cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "size-3.5" }), "Sign in as this user"]
									})]
								})
							]
						}, user.id))
					})]
				}),
				activeTab === "database" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-6 flex flex-wrap items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-serif text-2xl text-foreground",
								children: "PostgreSQL Database Registry"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: "Browse and inspect raw records from all 26 authoritative tables stored in PostgreSQL."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-medium text-muted-foreground",
										children: "Selected Table:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: selectedTable,
										onChange: (e) => {
											setSelectedTable(e.target.value);
											setTableOffset(0);
										},
										className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-semibold text-foreground focus:border-navy focus:outline-none cursor-pointer",
										children: tables.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: t.name,
											children: [
												t.name,
												" (",
												t.rowCount,
												" rows)"
											]
										}, t.name))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => loadTableData(selectedTable, tableOffset),
										disabled: tableLoading,
										className: "rounded-md border border-input bg-background p-1.5 text-muted-foreground hover:text-foreground cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: cn("size-3.5", tableLoading && "animate-spin") })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-6 flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-3 rounded-lg border border-border bg-ivory-deep/40",
							children: tables.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setSelectedTable(t.name);
									setTableOffset(0);
								},
								className: cn("rounded-md px-2.5 py-1 text-xs font-mono transition-colors cursor-pointer", selectedTable === t.name ? "bg-navy text-primary-foreground font-semibold shadow-sm" : "bg-card text-muted-foreground hover:text-foreground border border-border"),
								children: [
									t.name,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "opacity-70",
										children: [
											"(",
											t.rowCount,
											")"
										]
									})
								]
							}, t.name))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							tone: "card",
							className: "overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
								eyebrow: `Table: ${selectedTable}`,
								title: tableData ? `Showing ${tableData.totalRows} records (${tableData.columns.length} columns)` : selectedTable,
								aside: tableData && tableData.totalRows > 50 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: tableOffset === 0 || tableLoading,
											onClick: () => loadTableData(selectedTable, Math.max(0, tableOffset - 50)),
											className: "rounded border border-border bg-background px-2.5 py-1 text-foreground hover:bg-ivory-deep disabled:opacity-40 cursor-pointer",
											children: "← Prev 50"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground",
											children: [
												tableOffset + 1,
												"–",
												Math.min(tableOffset + 50, tableData.totalRows),
												" of",
												" ",
												tableData.totalRows
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: tableOffset + 50 >= tableData.totalRows || tableLoading,
											onClick: () => loadTableData(selectedTable, tableOffset + 50),
											className: "rounded border border-border bg-background px-2.5 py-1 text-foreground hover:bg-ivory-deep disabled:opacity-40 cursor-pointer",
											children: "Next 50 →"
										})
									]
								}) : null
							}), tableLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center p-20 text-xs text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-4 animate-spin mr-2 text-navy" }),
									"Querying ",
									selectedTable,
									"..."
								]
							}) : !tableData || tableData.rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-16 text-center text-xs text-muted-foreground",
								children: [
									"Table ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-foreground",
										children: selectedTable
									}),
									" currently contains 0 records."
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto max-h-[600px] overflow-y-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-left text-xs border-collapse",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
										className: "sticky top-0 bg-ivory-deep/90 text-muted-foreground border-b border-border font-mono backdrop-blur",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: tableData.columns.map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
											className: "px-4 py-2.5 font-semibold whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-foreground",
												children: col.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-muted-foreground font-normal",
												children: col.type
											})]
										}, col.name)) })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
										className: "divide-y divide-border font-mono text-[11px]",
										children: tableData.rows.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
											className: "hover:bg-ivory-deep/30 transition-colors",
											children: tableData.columns.map((col) => {
												const val = row[col.name];
												const isNull = val === null || val === void 0;
												let rendered = isNull ? "NULL" : String(val);
												if (!isNull && typeof val === "object") rendered = JSON.stringify(val);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: cn("px-4 py-2 whitespace-nowrap max-w-xs truncate", isNull ? "text-muted-foreground/50 italic" : "text-foreground"),
													title: rendered,
													children: rendered
												}, col.name);
											})
										}, idx))
									})]
								})
							})]
						})
					]
				}),
				activeTab === "methodology" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl text-foreground",
							children: methodologyEngine === "ecri" ? "ECRI Authoritative 132-Metric Registry" : "ARUI Authoritative 143-Metric Registry"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: methodologyEngine === "ecri" ? "Canonical ECRI v6.0 architecture: 11 Dimensions, 132 Canonical Metrics (12 per dimension), 132 Cards, and 153 Questions." : "Strict preservation of the 11 Domains, 143 Capabilities, 143 Metrics, 69 Cards, 63 Questions, and 25 Profile context fields."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex rounded-lg border border-border p-1 bg-muted/40 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setMethodologyEngine("ecri"),
								className: cn("px-3 py-1.5 text-xs font-medium rounded-md transition-all", methodologyEngine === "ecri" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"),
								children: "ECRI (132 Metrics)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setMethodologyEngine("arui"),
								className: cn("px-3 py-1.5 text-xs font-medium rounded-md transition-all", methodologyEngine === "arui" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"),
								children: "ARUI (143 Metrics)"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
						children: (methodologyEngine === "ecri" ? [
							{
								code: "D01",
								name: "Employer Demand Intelligence",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D02",
								name: "Employability Capability Framework",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D03",
								name: "Industry-Aligned Curriculum",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D04",
								name: "Experiential & Practice-Based Learning",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D05",
								name: "Career Development Infrastructure",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D06",
								name: "Transferable Core Skills",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D07",
								name: "Technology, AI & Data Literacy",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D08",
								name: "Evidence-Backed Portfolio",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D09",
								name: "Industry Ecosystem & Partnerships",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D10",
								name: "Employment Outcome Quality",
								capCount: 3,
								metrics: 12
							},
							{
								code: "D11",
								name: "Career Adaptability & Lifelong Readiness",
								capCount: 3,
								metrics: 12
							}
						] : [
							{
								code: "D01",
								name: "Institutional Strategy & Leadership",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D02",
								name: "Policy, Integrity & Governance",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D03",
								name: "Workforce & Talent Transformation",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D04",
								name: "Curriculum Modernisation & Pedagogy",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D05",
								name: "Student AI Literacy & Readiness",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D06",
								name: "Teaching Innovation & Learning",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D07",
								name: "Institutional Technology & Infrastructure",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D08",
								name: "Employability & Career Adaptability",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D09",
								name: "Research, Innovation & Commercialisation",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D10",
								name: "Operational Efficiency & Analytics",
								capCount: 13,
								metrics: 13
							},
							{
								code: "D11",
								name: "Future Readiness & Continuous Evolution",
								capCount: 13,
								metrics: 13
							}
						]).map((domain) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							tone: "card",
							className: "p-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-xs font-semibold text-navy",
										children: domain.code
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
										tone: "outline",
										children: methodologyEngine === "ecri" ? "ECRI v6.0" : "ARUI Canonical"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-3 font-serif text-base font-medium text-foreground",
									children: domain.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex items-center gap-3 text-xs text-muted-foreground border-t border-border pt-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [domain.capCount, " Capabilities"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [domain.metrics, " Metrics"] })
									]
								})
							]
						}, domain.code))
					})]
				})
			] }),
			showCreateModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-raised",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-serif text-xl font-medium text-foreground",
							children: "Create User & Institution"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: "New institutional accounts automatically receive an initialized 143-metric baseline assessment."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleCreateUser,
							className: "mt-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold uppercase tracking-wider text-muted-foreground",
									children: "Full Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: newUser.name,
									onChange: (e) => setNewUser({
										...newUser,
										name: e.target.value
									}),
									placeholder: "Prof. John Doe",
									className: "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold uppercase tracking-wider text-muted-foreground",
									children: "Email Address"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									required: true,
									value: newUser.email,
									onChange: (e) => setNewUser({
										...newUser,
										email: e.target.value
									}),
									placeholder: "john@university.edu",
									className: "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold uppercase tracking-wider text-muted-foreground",
										children: "Password"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setShowNewUserPassword(!showNewUserPassword),
										className: "text-[11px] text-navy hover:underline flex items-center gap-1 cursor-pointer",
										children: [showNewUserPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3" }), showNewUserPassword ? "Hide" : "Show"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative mt-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: showNewUserPassword ? "text" : "password",
										required: true,
										value: newUser.password,
										onChange: (e) => setNewUser({
											...newUser,
											password: e.target.value
										}),
										placeholder: "Create a strong password",
										className: "w-full rounded-md border border-input bg-background px-3 py-2 pr-9 text-xs text-foreground focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowNewUserPassword(!showNewUserPassword),
										className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer",
										tabIndex: -1,
										children: showNewUserPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" })
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold uppercase tracking-wider text-muted-foreground",
									children: "Role"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: newUser.role,
									onChange: (e) => setNewUser({
										...newUser,
										role: e.target.value
									}),
									className: "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-navy focus:outline-none cursor-pointer",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "INSTITUTION_ADMIN",
											children: "Institution Admin"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "ASSESSOR",
											children: "Assessor"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "SUPER_ADMIN",
											children: "Super Admin"
										})
									]
								})] }),
								newUser.role === "INSTITUTION_ADMIN" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold uppercase tracking-wider text-muted-foreground",
									children: "Institution Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: newUser.institutionName,
									onChange: (e) => setNewUser({
										...newUser,
										institutionName: e.target.value
									}),
									placeholder: "Imperial University of Technology",
									className: "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 flex items-center justify-end gap-3 pt-3 border-t border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowCreateModal(false),
										className: "rounded-md border border-input bg-background px-3.5 py-1.5 text-xs text-foreground hover:bg-ivory-deep cursor-pointer",
										children: "Cancel"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: "rounded-md bg-navy px-4 py-1.5 text-xs font-medium text-primary-foreground shadow-raised hover:bg-navy-deep cursor-pointer",
										children: "Create User"
									})]
								})
							]
						})
					]
				})
			}),
			resetTargetUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-raised",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-serif text-xl font-medium text-foreground",
							children: "Reset Password"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Update password for",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-foreground font-mono",
									children: resetTargetUser.email
								}),
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleResetPassword,
							className: "mt-5 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold uppercase tracking-wider text-muted-foreground",
									children: "New Password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowResetPassword(!showResetPassword),
									className: "text-[11px] text-navy hover:underline flex items-center gap-1 cursor-pointer",
									children: [showResetPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3" }), showResetPassword ? "Hide" : "Show"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative mt-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: showResetPassword ? "text" : "password",
									required: true,
									value: newPassword,
									onChange: (e) => setNewPassword(e.target.value),
									placeholder: "Enter new password",
									className: "w-full rounded-md border border-input bg-background px-3 py-2 pr-9 text-xs text-foreground focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowResetPassword(!showResetPassword),
									className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer",
									tabIndex: -1,
									children: showResetPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" })
								})]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-6 flex items-center justify-end gap-3 pt-3 border-t border-border",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setResetTargetUser(null),
									className: "rounded-md border border-input bg-background px-3.5 py-1.5 text-xs text-foreground hover:bg-ivory-deep cursor-pointer",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "rounded-md bg-navy px-4 py-1.5 text-xs font-medium text-primary-foreground shadow-raised hover:bg-navy-deep cursor-pointer",
									children: "Save Password"
								})]
							})]
						})
					]
				})
			})
		]
	});
}
//#endregion
export { AdminPage as component };
