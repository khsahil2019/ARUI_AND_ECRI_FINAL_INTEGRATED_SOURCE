import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { _ as useNavigate, g as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery, r as useSuspenseQuery } from "./_libs/tanstack__react-query.mjs";
import { L as GitBranch, b as Paperclip, bt as ArrowLeft, ct as Check, yt as ArrowRight } from "./_libs/lucide-react.mjs";
import { _ as queries, h as inScopeDomains, l as domainNames, r as StatusBadge, t as PageContainer, w as useSaveResponse } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
import { t as Route } from "./_workspace.assessment._domain-8Eyw2eW-.mjs";
import { t as Button } from "./_ssr/button-PJVP9td7.mjs";
import { n as ResponseControls, r as ResponsePanel, t as QuestionCard } from "./_ssr/response-controls-B21fNpgy.mjs";
import { n as SaveIndicator, r as SignalProgress } from "./_ssr/progress-J_BgIH2C.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.assessment._domain-B-6PHfMS.js
var import_jsx_runtime = require_jsx_runtime();
function DomainRunner() {
	const { assessmentId, domain } = Route.useRouteContext();
	const { p, engine } = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });
	const { data } = useSuspenseQuery(p ? queries.promptById(assessmentId, domain, p) : queries.nextPrompt(assessmentId, domain, null));
	const save = useSaveResponse(assessmentId);
	const priorId = data.prompt?.presentation.kind === "matrix" && data.prompt.presentation.rows.source === "prior_response" ? data.prompt.presentation.rows.promptId : null;
	const prior = useQuery({
		...queries.promptById(assessmentId, domain, priorId ?? "none"),
		enabled: !!priorId
	});
	const priorRows = (() => {
		if (!priorId || !prior.data?.prompt) return void 0;
		const pres = prior.data.prompt.presentation;
		const value = prior.data.existingResponse?.state === "answered" ? prior.data.existingResponse.value : null;
		if (pres.kind !== "multi_choice" || !Array.isArray(value)) return [];
		return pres.options.filter((o) => value.includes(o.value));
	})();
	const goTo = (promptId) => navigate({
		to: ".",
		search: {
			...promptId ? { p: promptId } : {},
			...engine ? { engine } : {}
		},
		params: { domain }
	});
	if (!data.prompt) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageContainer, {
		width: "narrow",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl py-10 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mx-auto flex size-12 items-center justify-center rounded-full bg-teal-soft text-teal",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "size-5",
						strokeWidth: 2.5
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "eyebrow mt-8",
					children: [
						domain,
						" · ",
						domainNames[domain]
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 text-3xl md:text-4xl",
					children: data.domainComplete ? "This domain is complete for now." : "Nothing further to ask right now."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground",
					children: "The assessment may return with targeted follow-ups once responses and evidence have been reviewed. You can revisit any response from the list below."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "mx-auto mt-8 max-w-md divide-y divide-border rounded-lg border border-border bg-card text-left shadow-card",
					children: data.history.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => goTo(h.promptId),
						className: "flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-sm hover:bg-ivory-deep/50",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-5 font-mono text-[11px] text-muted-foreground",
								children: i + 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex-1 text-foreground",
								children: h.theme
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StateChip, { state: h.state })
						]
					}) }, h.promptId))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 flex flex-wrap items-center justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/assessment",
							search: engine ? { engine } : {},
							children: "All domains"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextDomainButton, {
						current: domain,
						engine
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
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [position ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalProgress, {
					label: `${domain} · ${shortName(domain)}`,
					caption: `${position.theme} · Exploring ${position.withinTheme.current} of ${position.withinTheme.total}`,
					current: position.themeIndex,
					total: position.themeTotal
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "eyebrow",
					children: domain
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveIndicator, { state: save.isPending ? "saving" : "saved" })]
			}),
			position && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground",
				children: position.themes.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: cn("inline-flex items-center gap-2", t.state === "current" && "text-foreground"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 rounded-full", t.state === "complete" ? "bg-navy" : t.state === "current" ? "bg-blue" : "bg-border") }), t.label]
				}, t.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QuestionCard, {
				eyebrow: prompt.theme,
				theme: prompt.origin === "targeted" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
					tone: "amber",
					children: "Targeted follow-up"
				}) : `Theme ${position ? position.themeIndex + 1 : ""}`,
				question: prompt.prompt,
				help: prompt.help,
				className: "mt-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-300",
				footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					className: "text-muted-foreground",
					disabled: !prevId,
					onClick: () => goTo(prevId),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), " Previous"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [!hasResponse && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "Save a response, or tell us you're not sure, to continue"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						className: "h-10 px-5",
						disabled: !hasResponse,
						onClick: () => navigate({
							to: ".",
							params: { domain },
							search: {}
						}),
						children: ["Continue ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
					})]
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
					}),
					prompt.evidenceHints && prompt.evidenceHints.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "size-3.5" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Evidence that would strengthen this response:" }),
							prompt.evidenceHints.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-sm border border-border bg-ivory-deep/60 px-2 py-0.5 text-foreground/80",
								children: h
							}, h)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/evidence",
								className: "ml-auto text-blue underline-offset-4 hover:underline",
								children: "Open evidence workspace"
							})
						]
					})
				]
			}, prompt.id)
		]
	});
}
function shortName(code) {
	return domainNames[code].split(",")[0].split(" & ")[0];
}
function StateChip({ state }) {
	const map = {
		answered: {
			tone: "teal",
			label: "Answered"
		},
		not_sure: {
			tone: "blue",
			label: "Not sure"
		},
		not_applicable_requested: {
			tone: "amber",
			label: "N/A requested"
		},
		not_answered: {
			tone: "neutral",
			label: "Open"
		}
	};
	const m = map[state] ?? map["not_answered"];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
		tone: m.tone,
		children: m.label
	});
}
function NextDomainButton({ current, engine }) {
	const i = inScopeDomains.indexOf(current);
	const next = inScopeDomains[i + 1];
	if (!next) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		size: "lg",
		className: "h-11 px-6 text-[15px]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/evidence",
			search: engine ? { engine } : {},
			children: ["Continue to evidence ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		size: "lg",
		className: "h-11 px-6 text-[15px]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/assessment/$domain",
			params: { domain: next },
			search: engine ? { engine } : {},
			children: [
				"Begin ",
				next,
				" · ",
				shortName(next),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})
			]
		})
	});
}
//#endregion
export { DomainRunner as component };
