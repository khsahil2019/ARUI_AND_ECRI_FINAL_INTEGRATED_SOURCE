import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { T as Lock, U as Eye, W as EyeOff, pt as Briefcase, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { b as useLogin, i as Wordmark } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as Route } from "./ecri.login-oKuf0TIY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.login-Cyg9GmQF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EcriLoginPage() {
	const navigate = useNavigate();
	const { redirect: back } = Route.useSearch();
	const login = useLogin();
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const handleLogin = async (userEmail, userPass) => {
		try {
			const session = await login.mutateAsync({
				email: userEmail.trim(),
				password: userPass.trim(),
				productCode: "ecri",
				engine: "ecri"
			});
			if (session.engineEntitlements && session.engineEntitlements["ecri"] === "NOT_PURCHASED") {
				navigate({
					to: "/ecri/engagement",
					replace: true
				});
				return;
			}
			navigate({
				to: back ?? (session.user.role === "assessor" ? "/assessor" : "/ecri/overview"),
				replace: true
			});
		} catch {}
	};
	const submit = (e) => {
		e.preventDefault();
		handleLogin(email, password);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "hidden flex-col justify-between bg-slate-900 px-12 py-10 text-white lg:flex border-r border-teal/20",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, {
					inverse: true,
					engine: "ecri"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded bg-teal px-2.5 py-1 text-[11px] font-bold text-white uppercase tracking-wider",
							children: "ECRI Benchmark Engine"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-5 text-4xl leading-[1.12] text-white",
							children: "Institutional Benchmark for Graduate Employability & Career Readiness."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-6 text-[15px] leading-relaxed text-slate-300",
							children: "Exhaustive evaluation of 11 Dimensions, 132 Canonical Metrics, employer co-design, internships (WIL), and longitudinal career outcomes."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 grid grid-cols-2 gap-3 text-xs text-slate-300 border-t border-slate-800 pt-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold text-teal",
								children: "11 Dimensions"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px]",
								children: "Employer Demand to Lifelong Agility"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold text-teal",
								children: "132 Metrics"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px]",
								children: "792 Maturity Anchors"
							})] })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-xs text-slate-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "© 2026 ECRI Global Advisory" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/arui/login",
						className: "text-teal hover:underline font-semibold",
						children: "Switch to ARUI Engine Login →"
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "flex min-h-screen flex-col px-6 py-8 md:px-12 justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded bg-teal/10 px-2.5 py-1 text-xs font-bold text-teal uppercase tracking-wider",
									children: "ECRI Engine"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/arui/login",
									className: "text-xs text-muted-foreground hover:text-navy",
									children: ["Switch to ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "ARUI Engine" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-3 text-2xl font-bold text-foreground",
								children: "Sign in to ECRI Workspace"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "Enter authorized institutional credentials to access the Employability & Career Readiness benchmark."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submit,
						className: "space-y-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold uppercase tracking-wider text-foreground/80",
									children: "Institutional Email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									required: true,
									autoComplete: "email",
									value: email,
									onChange: (e) => setEmail(e.target.value),
									placeholder: "lead@horizon.edu",
									className: "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold uppercase tracking-wider text-foreground/80",
										children: "Password"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowPassword(!showPassword),
										className: "flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer",
										children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3.5" }), " Hide"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" }), " Show"] })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: showPassword ? "text" : "password",
										required: true,
										autoComplete: "current-password",
										value: password,
										onChange: (e) => setPassword(e.target.value),
										placeholder: "••••••••",
										className: "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 pr-10 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowPassword(!showPassword),
										className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground cursor-pointer",
										tabIndex: -1,
										children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" })
									})]
								})]
							}),
							login.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Invalid credentials. Please verify your email and password." })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: login.isPending,
								className: "mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal text-[14px] font-semibold text-white shadow-raised transition-colors hover:bg-teal/90 disabled:opacity-60",
								children: [login.isPending ? "Signing in…" : "Sign in to ECRI Workspace", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-center pt-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/ecri/engagement",
									className: "text-xs font-semibold text-teal hover:underline",
									children: "New institution? Register Institutional Account & Activate Engagement →"
								})
							})
						]
					}),
					{
						"BASE_URL": "/",
						"DEV": false,
						"MODE": "production",
						"PROD": true,
						"SSR": true,
						"TSS_DEV_SERVER": "false",
						"TSS_DEV_SSR_STYLES_BASEPATH": "/",
						"TSS_DEV_SSR_STYLES_ENABLED": "true",
						"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
						"TSS_INLINE_CSS_ENABLED": "false",
						"TSS_ROUTER_BASEPATH": "",
						"TSS_SERVER_FN_BASE": "/_serverFn/",
						"VITE_ARUI_API_BASE_URL": ""
					}["VITE_ENABLE_DEMO_CREDENTIALS"] === "true" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 rounded-xl border border-emerald-500/20 bg-emerald-50/50 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-bold text-teal uppercase tracking-wider mb-2 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "size-4" }), " 1-Click ECRI Demo Credentials"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setEmail("lead@horizon.edu");
										setPassword("horizon123");
										handleLogin("lead@horizon.edu", "horizon123");
									},
									disabled: login.isPending,
									className: "flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 text-xs font-medium text-foreground hover:border-teal hover:bg-card/80 transition-all cursor-pointer text-left shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-teal",
										children: "💼 Horizon State University (Dean of Career & WIL)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground",
										children: "lead@horizon.edu / horizon123 · 11 Dimensions · 132 Metrics"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4 text-teal shrink-0" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setEmail("industry@horizon.edu");
										setPassword("horizon123");
										handleLogin("industry@horizon.edu", "horizon123");
									},
									disabled: login.isPending,
									className: "flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground hover:border-teal hover:bg-card/80 transition-all cursor-pointer text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-foreground",
										children: "🤝 Director of Corporate Partnerships & WIL"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground",
										children: "industry@horizon.edu / horizon123 · Work-Integrated Learning"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5 text-muted-foreground shrink-0" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setEmail("assessor@ecri.org");
										setPassword("assessor123");
										handleLogin("assessor@ecri.org", "assessor123");
									},
									disabled: login.isPending,
									className: "flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground hover:border-teal hover:bg-card/80 transition-all cursor-pointer text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-foreground",
										children: "🔍 Lead ECRI Adjudicator"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground",
										children: "assessor@ecri.org / assessor123 · Calibration & Review"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5 text-muted-foreground shrink-0" })]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							className: "hover:underline",
							children: "← Master Portal Home"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-[11px]",
							children: "ECRI Master v6.0"
						})]
					})
				]
			})
		})]
	});
}
//#endregion
export { EcriLoginPage as component };
