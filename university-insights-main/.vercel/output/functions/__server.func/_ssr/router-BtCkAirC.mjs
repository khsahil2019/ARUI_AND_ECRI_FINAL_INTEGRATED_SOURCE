import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as useNavigate, c as HeadContent, d as createRouter, f as Outlet, g as Link, h as createRootRouteWithContext, m as createFileRoute, p as lazyRouteComponent, s as Scripts, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { C as LogOut, J as CreditCard, T as Lock, d as ShieldCheck, ft as Building2, it as CircleCheck, j as Layers, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, f as getApi, i as Wordmark, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as Route$29 } from "../_workspace-C7fIrHvf.mjs";
import { t as Route$30 } from "../_workspace.assessment._domain-8Eyw2eW-.mjs";
import { t as Route$31 } from "../_workspace.assessment.index-CPUvc-e9.mjs";
import { t as Route$32 } from "../_workspace.evidence-Ch4vR5Ti.mjs";
import { t as Route$33 } from "../_workspace.intelligence-B9aLQTOE.mjs";
import { t as Route$34 } from "../_workspace.orientation-D3u8daS8.mjs";
import { t as Route$35 } from "../_workspace.overview-boTbczi3.mjs";
import { t as Route$36 } from "../_workspace.profile-DsUwkwPQ.mjs";
import { t as Route$37 } from "../_workspace.pulse-D7QUg8Jw.mjs";
import { t as Route$38 } from "./arui-BMZXGink.mjs";
import { t as Route$39 } from "./arui.assessment._domain-BKNodcyY.mjs";
import { t as Route$40 } from "./arui.assessment.index-BnVWfiEP.mjs";
import { t as Route$41 } from "./arui.evidence-DFh0msTw.mjs";
import { t as Route$42 } from "./arui.intelligence-30cqKMKR.mjs";
import { t as Route$43 } from "./arui.login-CwPWZVFj.mjs";
import { t as Route$44 } from "./arui.orientation-BGEahSel.mjs";
import { t as Route$45 } from "./arui.overview-BaQIh9xE.mjs";
import { t as Route$46 } from "./arui.profile-DYrcNmAX.mjs";
import { t as Route$47 } from "./arui.pulse-CoymN7V0.mjs";
import { t as Route$48 } from "./assessor-DcqbW_5B.mjs";
import { t as Route$49 } from "./assessor._id.context-CZr_zmpX.mjs";
import { t as Route$50 } from "./assessor._id.evidence-CFmoZcuA.mjs";
import { t as Route$51 } from "./assessor._id.index-BwV4e1nc.mjs";
import { t as Route$52 } from "./assessor._id.responses-D4I7BzD0.mjs";
import { t as Route$53 } from "./assessor._id.runs-3CSQzLZR.mjs";
import { t as Route$54 } from "./assessor._id.scoring-Bt0bd0c5.mjs";
import { t as Route$55 } from "./ecri-BaP-GfGe.mjs";
import { t as Route$56 } from "./ecri.assessment._domain-7i-Kw-l-.mjs";
import { t as Route$57 } from "./ecri.assessment.index-CxK4X9ae.mjs";
import { t as Route$58 } from "./ecri.evidence-Bv5CO4Ai.mjs";
import { t as Route$59 } from "./ecri.intelligence-YAjXxfZq.mjs";
import { t as Route$60 } from "./ecri.login-oKuf0TIY.mjs";
import { t as Route$61 } from "./ecri.orientation-uKkJHaVW.mjs";
import { t as Route$62 } from "./ecri.overview-DXvOF2G2.mjs";
import { t as Route$63 } from "./ecri.profile-Dum2owar.mjs";
import { t as Route$64 } from "./ecri.pulse-mmQCQ6gI.mjs";
import { t as Route$65 } from "./login-jFlo43tg.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-BtCkAirC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-C0K2u0Us.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$28 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "AI Resilient University — Institutional AI Resilience Assessment" },
			{
				name: "description",
				content: "Understand how prepared your institution is for an AI-shaped future. An institutional AI resilience assessment for universities."
			},
			{
				name: "author",
				content: "AI Resilient University"
			},
			{
				property: "og:title",
				content: "AI Resilient University"
			},
			{
				property: "og:description",
				content: "Institutional AI Resilience Assessment for universities and higher-education institutions."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$28.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
var $$splitComponentImporter$25 = () => import("./routes-DuCEQBsy.mjs");
var Route$27 = createFileRoute("/")({
	head: () => ({ meta: [{ title: "Higher Education Advisory — Dual Assessment Frameworks (ARUI & ECRI)" }, {
		name: "description",
		content: "Institutional evaluation and transformation intelligence across AI Resilience (ARUI) and Graduate Employability (ECRI)."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$25, "component")
});
var $$splitComponentImporter$24 = () => import("./admin-BkRbQSBy.mjs");
var Route$26 = createFileRoute("/admin")({
	ssr: false,
	head: () => ({ meta: [{ title: "Super Admin Security & Database Explorer — AI Resilient University" }, {
		name: "description",
		content: "Super Admin Protected Management Panel for Users, Database Tables, and Assessment Progress."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$24, "component")
});
var Route$25 = createFileRoute("/portfolio")({ component: InstitutionalPortfolioPage });
function InstitutionalPortfolioPage() {
	const navigate = useNavigate();
	const api = getApi();
	const [session, setSession] = (0, import_react.useState)(null);
	const [portfolio, setPortfolio] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		async function loadData() {
			try {
				const s = await api.getSession();
				if (!s) {
					navigate({ to: "/ecri/login" });
					return;
				}
				setSession(s);
				const p = await api.getPortfolio();
				setPortfolio(p);
			} catch (err) {
				console.error("Failed to load portfolio:", err);
			} finally {
				setLoading(false);
			}
		}
		loadData();
	}, []);
	const handleLogout = async () => {
		await api.logout();
		navigate({ to: "/" });
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm font-medium",
		children: "Loading institutional assessment portfolio..."
	});
	const institutionName = portfolio?.institutionName || session?.institution?.name || "University Account";
	const user = session?.user;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground selection:bg-teal selection:text-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "flex items-center gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, { engine: "ecri" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden sm:inline-flex rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-semibold text-muted-foreground",
						children: "Institutional Assessment Portfolio"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden sm:flex flex-col text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-foreground",
							children: user?.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground text-[11px]",
							children: institutionName
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: handleLogout,
						className: "inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-muted-foreground hover:text-foreground transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign Out" })]
					})]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-7xl px-6 py-10 md:px-10 space-y-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "rounded-2xl border border-border bg-card p-8 shadow-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col md:flex-row md:items-center justify-between gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "size-4" }), " Single Institutional Identity (Instruction #56)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "text-3xl font-serif font-bold text-foreground",
									children: institutionName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground max-w-2xl leading-relaxed",
									children: "Centralized institutional management for all authorized Higher Education assessment instruments. Each assessment engine operates with independent methodology, evidence audit, and transformation roadmap."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-4 bg-muted/40 p-4 rounded-xl border border-border text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground block text-[11px]",
								children: "Active Engagements"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "text-lg font-bold text-teal",
								children: [
									portfolio?.totalActiveEngagements || 0,
									" /",
									" ",
									portfolio?.totalAvailableEngagements || 2
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-l border-border pl-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground block text-[11px]",
									children: "Primary Contact"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-sm text-foreground",
									children: user?.name
								})]
							})]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-between border-b border-border pb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-serif font-bold text-foreground",
							children: "Higher Education Assessment Instruments"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "One login. Separate engine entitlements and independent assessment workflows."
						})] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-6 md:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border-2 border-teal/40 bg-card p-6 shadow-sm flex flex-col justify-between space-y-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded bg-teal/10 px-3 py-1 text-xs font-bold text-teal",
											children: "11 Dimensions · 132 Metrics"
										}), session?.engineEntitlements?.["ecri"] === "ACTIVE" || portfolio?.entitlements.some((e) => e.productCode === "ecri" && e.status === "ACTIVE") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3.5" }), " Entitlement Active"]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3.5" }), " Unactivated"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-xl font-serif font-bold text-foreground",
										children: "ECRI — Employability & Career Readiness Index"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-xs text-muted-foreground leading-relaxed",
										children: "Comprehensive institutional evaluation across 11 dimensions of industry curriculum co-design, mandatory WIL/internships, AI work readiness, and graduate outcomes."
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-3 text-xs bg-muted/30 p-3.5 rounded-xl",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground block text-[11px]",
											children: "Engagement Cycle"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-foreground",
											children: "2026–2027 Annual"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground block text-[11px]",
											children: "Assessment Scope"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-teal",
											children: "Full 11 Dimensions"
										})] })]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground font-medium",
									children: ["Authoritative Methodology: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "ecri-v6.0" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/ecri/overview",
									className: "inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal/90 transition-all",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enter ECRI Workspace" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between space-y-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded bg-navy/10 px-3 py-1 text-xs font-bold text-navy",
											children: "11 Domains · 143 Metrics"
										}), session?.engineEntitlements?.["arui"] === "ACTIVE" || portfolio?.entitlements.some((e) => e.productCode === "arui" && e.status === "ACTIVE") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3.5" }), " Entitlement Active"]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3.5" }), " Unactivated"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-xl font-serif font-bold text-foreground",
										children: "ARUI — AI-Resilient University Index"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-xs text-muted-foreground leading-relaxed",
										children: "Institutional readiness framework for artificial intelligence adaptation, academic integrity governance, teaching transformation, and administrative resilience."
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-3 text-xs bg-muted/30 p-3.5 rounded-xl",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground block text-[11px]",
											children: "Engagement Cycle"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-foreground",
											children: "2026–2027 Annual"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground block text-[11px]",
											children: "Assessment Scope"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-navy",
											children: "Comprehensive 11 Domains"
										})] })]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground font-medium",
									children: ["Authoritative Methodology: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "arui-v4.0" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/arui/overview",
									className: "inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-navy/90 transition-all",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enter ARUI Workspace" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
								})]
							})]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "rounded-2xl border border-dashed border-border p-6 bg-muted/20",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex size-10 items-center justify-center rounded-xl bg-teal/10 text-teal",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "size-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-sm font-bold text-foreground",
								children: "Extensible Higher Education Assessment Architecture"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground leading-relaxed",
								children: "As future evaluation frameworks (e.g. Sustainability & ESG Index, Global Research Impact Benchmark) are introduced, your institution accesses them seamlessly through this account without creating new credentials."
							})]
						})]
					})
				})
			]
		})]
	});
}
var $$splitComponentImporter$23 = () => import("./arui.index-VClMsnnu.mjs");
var Route$24 = createFileRoute("/arui/")({
	head: () => ({ meta: [{ title: "ARUI — AI-Resilient University Index | Institutional Assessment & Intelligence Instrument" }, {
		name: "description",
		content: "An authoritative institutional assessment, evidence intelligence and transformation instrument for higher education evaluating universities across 11 domains and 143 metrics of institutional AI resilience, governance, curriculum, faculty capability, and student agency."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$23, "component")
});
var $$splitComponentImporter$22 = () => import("./arui.sample-D3Q1ljXh.mjs");
var Route$23 = createFileRoute("/arui/sample")({ component: lazyRouteComponent($$splitComponentImporter$22, "component") });
var $$splitComponentImporter$21 = () => import("./assessor.index-Cj7KRoUy.mjs");
var Route$22 = createFileRoute("/assessor/")({
	loader: ({ context }) => context.queryClient.ensureQueryData(queries.assessorQueue()).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Review queue — ARUI Assessor" },
		{
			name: "description",
			content: "Institutional assessments awaiting assessor review, scoring and preliminary score runs."
		},
		{
			property: "og:title",
			content: "Review queue — ARUI Assessor"
		},
		{
			property: "og:description",
			content: "Assessor review queue."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
var $$splitComponentImporter$20 = () => import("./assessor._id-CAxWDnJs.mjs");
var Route$21 = createFileRoute("/assessor/$id")({
	loader: ({ context, params }) => context.queryClient.ensureQueryData(queries.assessorAssessment(params.id)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./ecri.index-B7QqtcKo.mjs");
var Route$20 = createFileRoute("/ecri/")({
	head: () => ({ meta: [{ title: "ECRI — Employability & Career Readiness Intelligence | Institutional Assessment Instrument" }, {
		name: "description",
		content: "A premium institutional assessment, intelligence and transformation instrument for higher education evaluating universities across 11 dimensions and 132 metrics of graduate employability, curriculum co-design, and work-integrated learning."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var Route$19 = createFileRoute("/ecri/engagement")({ component: EcriEngagementPage });
function EcriEngagementPage() {
	const navigate = useNavigate();
	const api = getApi();
	const [session, setSession] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [activating, setActivating] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [isRegisterMode, setIsRegisterMode] = (0, import_react.useState)(false);
	const [authForm, setAuthForm] = (0, import_react.useState)({
		institutionName: "",
		email: "",
		password: "",
		name: "",
		designation: "",
		phone: ""
	});
	const [authLoading, setAuthLoading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		async function checkAuth() {
			try {
				const s = await api.getSession("ecri");
				setSession(s);
			} catch (err) {
				console.error("Auth check failed:", err);
			} finally {
				setLoading(false);
			}
		}
		checkAuth();
	}, []);
	const handleAuthSubmit = async (e) => {
		e.preventDefault();
		setAuthLoading(true);
		setError(null);
		try {
			if (isRegisterMode) {
				const s = await api.register({
					institutionName: authForm.institutionName,
					email: authForm.email,
					password: authForm.password,
					name: authForm.name,
					designation: authForm.designation,
					phone: authForm.phone,
					productCode: "ecri"
				});
				setSession(s);
			} else {
				const s = await api.login({
					email: authForm.email,
					password: authForm.password,
					productCode: "ecri",
					engine: "ecri"
				});
				setSession(s);
			}
		} catch (err) {
			setError(err.message || "Authentication failed. Please check your credentials.");
		} finally {
			setAuthLoading(false);
		}
	};
	const handleActivateEngagement = async () => {
		setActivating(true);
		setError(null);
		try {
			await api.purchaseEngine("ecri", {
				productCode: "ecri",
				paymentMethod: "CARD",
				amount: 4999,
				currency: "USD",
				notes: "Institutional Assessment Engagement Activation"
			});
			navigate({ to: "/ecri/overview" });
		} catch (err) {
			setError(err.message || "Failed to activate assessment engagement.");
		} finally {
			setActivating(false);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm font-medium",
		children: "Loading engagement details..."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground selection:bg-teal selection:text-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/ecri",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, { engine: "ecri" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden sm:inline-flex rounded-full border border-teal/30 bg-teal/10 px-3 py-1 text-xs font-bold text-teal",
						children: "Institutional Assessment Engagement"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/ecri",
					className: "text-xs font-semibold text-muted-foreground hover:text-foreground",
					children: "← Back to Public Overview"
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-5xl px-6 py-12 md:px-10 space-y-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 rounded-full border border-teal/40 bg-teal/5 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-teal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3.5" }), " Institutional Engagement Activation"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-3xl sm:text-4xl font-serif font-bold text-foreground",
							children: "Employability & Career Readiness Index (ECRI)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mx-auto max-w-2xl text-xs sm:text-sm text-muted-foreground leading-relaxed",
							children: "Activate institutional evaluation for the 2026–2027 cycle. Comprehensive 11-dimension diagnostics, audit-grade evidence review, executive scoreboard, and boardroom PDF dossiers."
						})
					]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs font-medium text-rose-700 dark:text-rose-400 text-center",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-8 md:grid-cols-12",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "md:col-span-7 space-y-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base font-serif font-bold text-foreground",
								children: "Assessment Scope & Methodology Deliverables"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-3 text-xs",
								children: [
									{
										title: "Exhaustive 11 Dimensions & 132 Metrics",
										desc: "Curriculum co-design, work-integrated learning, career services, digital skills, alumni mobility."
									},
									{
										title: "Audit-Grade Evidence Verification",
										desc: "AI-Assisted Evidence Analysis & Reconciliation against 792 calibrated maturity anchors (E0 to E3 evidence signals)."
									},
									{
										title: "Executive Assessment Dossier (PDF)",
										desc: "Boardroom-ready analytical report answering the 5 core leadership strategy questions."
									},
									{
										title: "Multi-Horizon Transformation Roadmap",
										desc: "Actionable 3-horizon interventions with quantitative maturity targets and priority sequencing."
									},
									{
										title: "Longitudinal Reassessment & Benchmarking",
										desc: "Annual evolution tracking and comparative intelligence with zero fake rankings guarantee."
									}
								].map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 text-teal shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-foreground block",
										children: item.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground text-[11px] leading-relaxed",
										children: item.desc
									})] })]
								}, idx))
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "md:col-span-5 space-y-6",
						children: session ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border-2 border-teal/40 bg-card p-6 shadow-sm space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold uppercase tracking-wider text-teal",
											children: "Account Recognized (Instruction #59)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-xl font-serif font-bold text-foreground",
											children: session.institution?.name || "Registered University"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												"Authorized Contact: ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: session.user.name }),
												" (",
												session.user.email,
												")"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-border bg-muted/30 p-4 space-y-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between items-center text-muted-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Institutional Engagement Fee:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "line-through",
												children: "$5,499.00"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between items-center text-sm font-bold text-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Standard Annual Rate:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-teal text-base",
												children: "$4,999.00 USD"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[11px] text-muted-foreground",
											children: "Includes 12 months workspace access & full audit verification."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: handleActivateEngagement,
									disabled: activating,
									className: "w-full flex items-center justify-center gap-2 rounded-xl bg-teal py-3.5 text-xs font-bold text-white shadow-raised hover:bg-teal/90 transition-all disabled:opacity-60",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activating ? "Activating Engagement..." : "Activate ECRI Assessment ($4,999 USD)" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-center text-muted-foreground",
									children: "Secure server-side entitlement activation. Payment receipt and invoice are instantly generated."
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border bg-card p-6 shadow-sm space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between border-b border-border pb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-base font-serif font-bold text-foreground",
										children: isRegisterMode ? "Register Institutional Account" : "Sign In to Proceed"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setIsRegisterMode(!isRegisterMode),
										className: "text-xs font-semibold text-teal hover:underline",
										children: isRegisterMode ? "Existing Account? Sign In" : "New? Register First"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: isRegisterMode ? "Establish your institutional identity prior to assessment activation (Instruction #58)." : "Use your existing institutional credentials to activate ECRI without creating a duplicate account."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleAuthSubmit,
									className: "space-y-3.5 text-xs",
									children: [
										isRegisterMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block font-semibold mb-1",
											children: "Institution Name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											required: true,
											value: authForm.institutionName,
											onChange: (e) => setAuthForm({
												...authForm,
												institutionName: e.target.value
											}),
											placeholder: "e.g. Apex Global University",
											className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-teal"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block font-semibold mb-1",
												children: "Contact Name"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												required: true,
												value: authForm.name,
												onChange: (e) => setAuthForm({
													...authForm,
													name: e.target.value
												}),
												placeholder: "e.g. Dr. Jane Smith",
												className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-teal"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block font-semibold mb-1",
												children: "Designation"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: authForm.designation,
												onChange: (e) => setAuthForm({
													...authForm,
													designation: e.target.value
												}),
												placeholder: "e.g. Dean / Registrar",
												className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-teal"
											})] })]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block font-semibold mb-1",
											children: "Institutional Email"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "email",
											required: true,
											value: authForm.email,
											onChange: (e) => setAuthForm({
												...authForm,
												email: e.target.value
											}),
											placeholder: "e.g. assessment@university.edu",
											className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-teal"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block font-semibold mb-1",
											children: "Password"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "password",
											required: true,
											value: authForm.password,
											onChange: (e) => setAuthForm({
												...authForm,
												password: e.target.value
											}),
											placeholder: "••••••••••••",
											className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-teal"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "submit",
											disabled: authLoading,
											className: "w-full flex items-center justify-center gap-2 rounded-xl bg-teal py-3 text-xs font-bold text-white shadow-raised hover:bg-teal/90 transition-all disabled:opacity-60",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: authLoading ? "Processing..." : isRegisterMode ? "Create Account & Proceed" : "Sign In & Proceed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
										})
									]
								})
							]
						})
					})]
				})
			]
		})]
	});
}
var $$splitComponentImporter$18 = () => import("./ecri.sample-CX36won4.mjs");
var Route$18 = createFileRoute("/ecri/sample")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("./arui.sample.index-DX4nyLOJ.mjs");
var Route$17 = createFileRoute("/arui/sample/")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var $$splitComponentImporter$16 = () => import("./arui.sample.assessor-DKdZNaHR.mjs");
var Route$16 = createFileRoute("/arui/sample/assessor")({ component: lazyRouteComponent($$splitComponentImporter$16, "component") });
var $$splitComponentImporter$15 = () => import("./arui.sample.continuous-DxBPpHI7.mjs");
var Route$15 = createFileRoute("/arui/sample/continuous")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("./arui.sample.domains-N2ZcrJCh.mjs");
var Route$14 = createFileRoute("/arui/sample/domains")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./arui.sample.flow-C03IdbeD.mjs");
var Route$13 = createFileRoute("/arui/sample/flow")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./arui.sample.institution-IsEbTWuR.mjs");
var Route$12 = createFileRoute("/arui/sample/institution")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./arui.sample.methodology-CKO06Pac.mjs");
var Route$11 = createFileRoute("/arui/sample/methodology")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./arui.sample.profile-ChbxLvdh.mjs");
var Route$10 = createFileRoute("/arui/sample/profile")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./arui.sample.receive-DP3Hc8e2.mjs");
var Route$9 = createFileRoute("/arui/sample/receive")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./arui.sample.reports-CtnMgWvK.mjs");
var Route$8 = createFileRoute("/arui/sample/reports")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./arui.sample.what-jT9pjmUz.mjs");
var Route$7 = createFileRoute("/arui/sample/what")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./arui.sample.why-BFKY6zxV.mjs");
var Route$6 = createFileRoute("/arui/sample/why")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./ecri.sample.index-Bw0T4VWR.mjs");
var Route$5 = createFileRoute("/ecri/sample/")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./ecri.sample.assessor-9ntG14Rr.mjs");
var Route$4 = createFileRoute("/ecri/sample/assessor")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./ecri.sample.continuous-BGGXbpPq.mjs");
var Route$3 = createFileRoute("/ecri/sample/continuous")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./ecri.sample.institution-DNLrGhuP.mjs");
var Route$2 = createFileRoute("/ecri/sample/institution")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./ecri.sample.profile-Dr3FON36.mjs");
var Route$1 = createFileRoute("/ecri/sample/profile")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./ecri.sample.reports-QXY61V_G.mjs");
var Route = createFileRoute("/ecri/sample/reports")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$27.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$28
});
var WorkspaceRoute = Route$29.update({
	id: "/_workspace",
	getParentRoute: () => Route$28
});
var AdminRoute = Route$26.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => Route$28
});
var AruiRoute = Route$38.update({
	id: "/arui",
	path: "/arui",
	getParentRoute: () => Route$28
});
var AssessorRoute = Route$48.update({
	id: "/assessor",
	path: "/assessor",
	getParentRoute: () => Route$28
});
var EcriRoute = Route$55.update({
	id: "/ecri",
	path: "/ecri",
	getParentRoute: () => Route$28
});
var LoginRoute = Route$65.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$28
});
var PortfolioRoute = Route$25.update({
	id: "/portfolio",
	path: "/portfolio",
	getParentRoute: () => Route$28
});
var WorkspaceEvidenceRoute = Route$32.update({
	id: "/evidence",
	path: "/evidence",
	getParentRoute: () => WorkspaceRoute
});
var WorkspaceIntelligenceRoute = Route$33.update({
	id: "/intelligence",
	path: "/intelligence",
	getParentRoute: () => WorkspaceRoute
});
var WorkspaceOrientationRoute = Route$34.update({
	id: "/orientation",
	path: "/orientation",
	getParentRoute: () => WorkspaceRoute
});
var WorkspaceOverviewRoute = Route$35.update({
	id: "/overview",
	path: "/overview",
	getParentRoute: () => WorkspaceRoute
});
var WorkspaceProfileRoute = Route$36.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => WorkspaceRoute
});
var WorkspacePulseRoute = Route$37.update({
	id: "/pulse",
	path: "/pulse",
	getParentRoute: () => WorkspaceRoute
});
var AruiIndexRoute = Route$24.update({
	id: "/",
	path: "/",
	getParentRoute: () => AruiRoute
});
var AruiEvidenceRoute = Route$41.update({
	id: "/evidence",
	path: "/evidence",
	getParentRoute: () => AruiRoute
});
var AruiIntelligenceRoute = Route$42.update({
	id: "/intelligence",
	path: "/intelligence",
	getParentRoute: () => AruiRoute
});
var AruiLoginRoute = Route$43.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => AruiRoute
});
var AruiOrientationRoute = Route$44.update({
	id: "/orientation",
	path: "/orientation",
	getParentRoute: () => AruiRoute
});
var AruiOverviewRoute = Route$45.update({
	id: "/overview",
	path: "/overview",
	getParentRoute: () => AruiRoute
});
var AruiProfileRoute = Route$46.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => AruiRoute
});
var AruiPulseRoute = Route$47.update({
	id: "/pulse",
	path: "/pulse",
	getParentRoute: () => AruiRoute
});
var AruiSampleRoute = Route$23.update({
	id: "/sample",
	path: "/sample",
	getParentRoute: () => AruiRoute
});
var AssessorIndexRoute = Route$22.update({
	id: "/",
	path: "/",
	getParentRoute: () => AssessorRoute
});
var AssessorIdRoute = Route$21.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => AssessorRoute
});
var EcriIndexRoute = Route$20.update({
	id: "/",
	path: "/",
	getParentRoute: () => EcriRoute
});
var EcriEngagementRoute = Route$19.update({
	id: "/engagement",
	path: "/engagement",
	getParentRoute: () => EcriRoute
});
var EcriEvidenceRoute = Route$58.update({
	id: "/evidence",
	path: "/evidence",
	getParentRoute: () => EcriRoute
});
var EcriIntelligenceRoute = Route$59.update({
	id: "/intelligence",
	path: "/intelligence",
	getParentRoute: () => EcriRoute
});
var EcriLoginRoute = Route$60.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => EcriRoute
});
var EcriOrientationRoute = Route$61.update({
	id: "/orientation",
	path: "/orientation",
	getParentRoute: () => EcriRoute
});
var EcriOverviewRoute = Route$62.update({
	id: "/overview",
	path: "/overview",
	getParentRoute: () => EcriRoute
});
var EcriProfileRoute = Route$63.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => EcriRoute
});
var EcriPulseRoute = Route$64.update({
	id: "/pulse",
	path: "/pulse",
	getParentRoute: () => EcriRoute
});
var EcriSampleRoute = Route$18.update({
	id: "/sample",
	path: "/sample",
	getParentRoute: () => EcriRoute
});
var WorkspaceAssessmentIndexRoute = Route$31.update({
	id: "/assessment/",
	path: "/assessment/",
	getParentRoute: () => WorkspaceRoute
});
var WorkspaceAssessmentDomainRoute = Route$30.update({
	id: "/assessment/$domain",
	path: "/assessment/$domain",
	getParentRoute: () => WorkspaceRoute
});
var AruiAssessmentIndexRoute = Route$40.update({
	id: "/assessment/",
	path: "/assessment/",
	getParentRoute: () => AruiRoute
});
var AruiAssessmentDomainRoute = Route$39.update({
	id: "/assessment/$domain",
	path: "/assessment/$domain",
	getParentRoute: () => AruiRoute
});
var AruiSampleIndexRoute = Route$17.update({
	id: "/",
	path: "/",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleAssessorRoute = Route$16.update({
	id: "/assessor",
	path: "/assessor",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleContinuousRoute = Route$15.update({
	id: "/continuous",
	path: "/continuous",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleDomainsRoute = Route$14.update({
	id: "/domains",
	path: "/domains",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleFlowRoute = Route$13.update({
	id: "/flow",
	path: "/flow",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleInstitutionRoute = Route$12.update({
	id: "/institution",
	path: "/institution",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleMethodologyRoute = Route$11.update({
	id: "/methodology",
	path: "/methodology",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleProfileRoute = Route$10.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleReceiveRoute = Route$9.update({
	id: "/receive",
	path: "/receive",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleReportsRoute = Route$8.update({
	id: "/reports",
	path: "/reports",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleWhatRoute = Route$7.update({
	id: "/what",
	path: "/what",
	getParentRoute: () => AruiSampleRoute
});
var AruiSampleWhyRoute = Route$6.update({
	id: "/why",
	path: "/why",
	getParentRoute: () => AruiSampleRoute
});
var AssessorIdIndexRoute = Route$51.update({
	id: "/",
	path: "/",
	getParentRoute: () => AssessorIdRoute
});
var AssessorIdContextRoute = Route$49.update({
	id: "/context",
	path: "/context",
	getParentRoute: () => AssessorIdRoute
});
var AssessorIdEvidenceRoute = Route$50.update({
	id: "/evidence",
	path: "/evidence",
	getParentRoute: () => AssessorIdRoute
});
var AssessorIdResponsesRoute = Route$52.update({
	id: "/responses",
	path: "/responses",
	getParentRoute: () => AssessorIdRoute
});
var AssessorIdRunsRoute = Route$53.update({
	id: "/runs",
	path: "/runs",
	getParentRoute: () => AssessorIdRoute
});
var AssessorIdScoringRoute = Route$54.update({
	id: "/scoring",
	path: "/scoring",
	getParentRoute: () => AssessorIdRoute
});
var EcriAssessmentIndexRoute = Route$57.update({
	id: "/assessment/",
	path: "/assessment/",
	getParentRoute: () => EcriRoute
});
var EcriAssessmentDomainRoute = Route$56.update({
	id: "/assessment/$domain",
	path: "/assessment/$domain",
	getParentRoute: () => EcriRoute
});
var EcriSampleIndexRoute = Route$5.update({
	id: "/",
	path: "/",
	getParentRoute: () => EcriSampleRoute
});
var EcriSampleAssessorRoute = Route$4.update({
	id: "/assessor",
	path: "/assessor",
	getParentRoute: () => EcriSampleRoute
});
var EcriSampleContinuousRoute = Route$3.update({
	id: "/continuous",
	path: "/continuous",
	getParentRoute: () => EcriSampleRoute
});
var EcriSampleInstitutionRoute = Route$2.update({
	id: "/institution",
	path: "/institution",
	getParentRoute: () => EcriSampleRoute
});
var EcriSampleProfileRoute = Route$1.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => EcriSampleRoute
});
var EcriSampleReportsRoute = Route.update({
	id: "/reports",
	path: "/reports",
	getParentRoute: () => EcriSampleRoute
});
var WorkspaceRouteChildren = {
	WorkspaceEvidenceRoute,
	WorkspaceIntelligenceRoute,
	WorkspaceOrientationRoute,
	WorkspaceOverviewRoute,
	WorkspaceProfileRoute,
	WorkspacePulseRoute,
	WorkspaceAssessmentDomainRoute,
	WorkspaceAssessmentIndexRoute
};
var WorkspaceRouteWithChildren = WorkspaceRoute._addFileChildren(WorkspaceRouteChildren);
var AruiSampleRouteChildren = {
	AruiSampleAssessorRoute,
	AruiSampleContinuousRoute,
	AruiSampleDomainsRoute,
	AruiSampleFlowRoute,
	AruiSampleInstitutionRoute,
	AruiSampleMethodologyRoute,
	AruiSampleProfileRoute,
	AruiSampleReceiveRoute,
	AruiSampleReportsRoute,
	AruiSampleWhatRoute,
	AruiSampleWhyRoute,
	AruiSampleIndexRoute
};
var AruiRouteChildren = {
	AruiEvidenceRoute,
	AruiIntelligenceRoute,
	AruiLoginRoute,
	AruiOrientationRoute,
	AruiOverviewRoute,
	AruiProfileRoute,
	AruiPulseRoute,
	AruiSampleRoute: AruiSampleRoute._addFileChildren(AruiSampleRouteChildren),
	AruiIndexRoute,
	AruiAssessmentDomainRoute,
	AruiAssessmentIndexRoute
};
var AruiRouteWithChildren = AruiRoute._addFileChildren(AruiRouteChildren);
var AssessorIdRouteChildren = {
	AssessorIdContextRoute,
	AssessorIdEvidenceRoute,
	AssessorIdResponsesRoute,
	AssessorIdRunsRoute,
	AssessorIdScoringRoute,
	AssessorIdIndexRoute
};
var AssessorRouteChildren = {
	AssessorIdRoute: AssessorIdRoute._addFileChildren(AssessorIdRouteChildren),
	AssessorIndexRoute
};
var AssessorRouteWithChildren = AssessorRoute._addFileChildren(AssessorRouteChildren);
var EcriSampleRouteChildren = {
	EcriSampleAssessorRoute,
	EcriSampleContinuousRoute,
	EcriSampleInstitutionRoute,
	EcriSampleProfileRoute,
	EcriSampleReportsRoute,
	EcriSampleIndexRoute
};
var EcriRouteChildren = {
	EcriEngagementRoute,
	EcriEvidenceRoute,
	EcriIntelligenceRoute,
	EcriLoginRoute,
	EcriOrientationRoute,
	EcriOverviewRoute,
	EcriProfileRoute,
	EcriPulseRoute,
	EcriSampleRoute: EcriSampleRoute._addFileChildren(EcriSampleRouteChildren),
	EcriIndexRoute,
	EcriAssessmentDomainRoute,
	EcriAssessmentIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	WorkspaceRoute: WorkspaceRouteWithChildren,
	AdminRoute,
	AruiRoute: AruiRouteWithChildren,
	AssessorRoute: AssessorRouteWithChildren,
	EcriRoute: EcriRoute._addFileChildren(EcriRouteChildren),
	LoginRoute,
	PortfolioRoute
};
var routeTree = Route$28._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
