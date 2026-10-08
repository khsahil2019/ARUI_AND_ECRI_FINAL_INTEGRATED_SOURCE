import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { L as GitBranch, bt as ArrowLeft, ct as Check, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, n as PagePending, r as StatusBadge, t as PageContainer, u as ecriDimensionNames, w as useSaveResponse } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as Button } from "./button-PJVP9td7.mjs";
import { n as ResponseControls, r as ResponsePanel, t as QuestionCard } from "./response-controls-B21fNpgy.mjs";
import { n as SaveIndicator, r as SignalProgress } from "./progress-J_BgIH2C.mjs";
import { t as Route } from "./ecri.assessment._domain-7i-Kw-l-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.assessment._domain-dqQ685VM.js
var import_jsx_runtime = require_jsx_runtime();
function EcriDomainRunner() {
	const ctx = Route.useRouteContext();
	const assessmentId = ctx?.assessmentId;
	const domain = ctx?.domain;
	const { p } = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });
	const { data } = useQuery({
		...p ? queries.promptById(assessmentId || "", domain, p) : queries.nextPrompt(assessmentId || "", domain, null),
		enabled: !!assessmentId && !!domain
	});
	const save = useSaveResponse(assessmentId || "");
	const priorId = data?.prompt?.presentation.kind === "matrix" && data.prompt.presentation.rows.source === "prior_response" ? data.prompt.presentation.rows.promptId : null;
	const prior = useQuery({
		...queries.promptById(assessmentId || "", domain, priorId ?? "none"),
		enabled: !!priorId
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {});
	const priorRows = (() => {
		if (!priorId || !prior.data?.prompt) return void 0;
		const pres = prior.data.prompt.presentation;
		const value = prior.data.existingResponse?.state === "answered" ? prior.data.existingResponse.value : null;
		if (pres.kind !== "multi_choice" || !Array.isArray(value)) return [];
		return pres.options.filter((o) => value.includes(o.value));
	})();
	const goTo = (promptId) => navigate({
		to: ".",
		search: promptId ? { p: promptId } : {},
		params: { domain }
	});
	if (!data.prompt) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageContainer, {
		width: "narrow",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl py-10 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "size-5",
						strokeWidth: 2.5
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "eyebrow mt-8 text-emerald-800",
					children: [
						domain,
						" · ",
						ecriDimensionNames[domain]
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 text-3xl md:text-4xl font-serif",
					children: data.domainComplete ? "This dimension is complete for now." : "Nothing further to evaluate right now."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground",
					children: "The assessment will calculate calibration signals and verify against industry co-design metrics."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 flex flex-wrap items-center justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/ecri/assessment",
							children: "All 11 Dimensions"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "bg-emerald-600 text-white hover:bg-emerald-700",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/ecri/evidence",
							children: "Continue to WIL & Evidence Vault →"
						})
					})]
				})
			]
		})
	});
	const { prompt, position, existingResponse: existing } = data;
	const idx = data.history.findIndex((h) => h.promptId === prompt.id);
	const prevId = idx > 0 ? data.history[idx - 1]?.promptId : idx === -1 && data.history.length ? data.history[data.history.length - 1]?.promptId : void 0;
	const hasResponse = !!existing;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "narrow",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end justify-between gap-4",
			children: [position ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalProgress, {
				label: `${domain} · ${ecriDimensionNames[domain].split(",")[0]}`,
				caption: `${position.theme} · Exploring ${position.withinTheme.current} of ${position.withinTheme.total}`,
				current: position.themeIndex,
				total: position.themeTotal
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "eyebrow text-emerald-800",
				children: domain
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveIndicator, { state: save.isPending ? "saving" : "saved" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QuestionCard, {
			eyebrow: prompt.theme,
			theme: prompt.origin === "targeted" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
				tone: "amber",
				children: "Targeted follow-up"
			}) : `Theme ${position ? position.themeIndex + 1 : ""}`,
			question: prompt.prompt,
			help: prompt.help,
			className: "mt-6 border-emerald-100",
			footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "ghost",
				className: "text-muted-foreground",
				disabled: !prevId,
				onClick: () => goTo(prevId),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), " Previous"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					className: "h-10 px-5 bg-emerald-600 text-white hover:bg-emerald-700",
					disabled: !hasResponse,
					onClick: () => navigate({
						to: ".",
						params: { domain },
						search: {}
					}),
					children: ["Continue ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
				})
			})] }),
			children: [
				prompt.targetedReason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5 flex gap-3 rounded-md border border-amber/40 bg-amber-soft/40 px-4 py-3 text-[13.5px] leading-relaxed text-foreground/80",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitBranch, { className: "mt-0.5 size-4 shrink-0 text-amber" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: prompt.targetedReason })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsePanel, {
					prompt,
					existing,
					saving: save.isPending,
					onSave: (input) => save.mutate({
						promptId: prompt.id,
						...input
					}),
					priorRows,
					autosaveChoices: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponseControls, {
					prompt,
					existing,
					onSave: (input) => save.mutate({
						promptId: prompt.id,
						...input
					}),
					className: "mt-4"
				})
			]
		}, prompt.id)]
	});
}
//#endregion
export { EcriDomainRunner as component };
