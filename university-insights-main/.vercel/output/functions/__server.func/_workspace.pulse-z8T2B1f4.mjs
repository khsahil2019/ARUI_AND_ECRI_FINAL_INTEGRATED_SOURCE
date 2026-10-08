import { r as __toESM } from "./_runtime.mjs";
import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "./_libs/tanstack__react-query.mjs";
import { bt as ArrowLeft, ct as Check, yt as ArrowRight } from "./_libs/lucide-react.mjs";
import { _ as queries, l as domainNames, t as PageContainer, w as useSaveResponse } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
import { t as Button } from "./_ssr/button-PJVP9td7.mjs";
import { n as ResponseControls, r as ResponsePanel, t as QuestionCard } from "./_ssr/response-controls-B21fNpgy.mjs";
import { n as SaveIndicator, r as SignalProgress } from "./_ssr/progress-J_BgIH2C.mjs";
import { n as InsightCard } from "./_ssr/insight-card-qJj05vHO.mjs";
import { t as Route } from "./_workspace.pulse-D7QUg8Jw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.pulse-z8T2B1f4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PulsePage() {
	const { assessmentId } = Route.useRouteContext();
	const { data: screening } = useSuspenseQuery(queries.screening(assessmentId));
	const save = useSaveResponse(assessmentId);
	const prompts = screening?.prompts || [];
	const responded = new Set((screening?.responses || []).map((r) => r.promptId));
	const firstOpen = prompts.findIndex((p) => !responded.has(p.id));
	const [index, setIndex] = (0, import_react.useState)(firstOpen === -1 ? 0 : firstOpen);
	const [complete, setComplete] = (0, import_react.useState)(Boolean(screening?.complete && firstOpen === -1));
	if (prompts.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageContainer, {
		width: "narrow",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl py-10 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 text-3xl font-serif",
					children: "Assessment Ready"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground",
					children: "No preliminary screening signals required. You can proceed directly to the domain assessment."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						className: "h-11 px-6 text-[15px]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/assessment/$domain",
							params: { domain: "D01" },
							children: ["Begin D01 · Institutional Strategy ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-2 size-4" })]
						})
					})
				})
			]
		})
	});
	const prompt = prompts[index] || prompts[0];
	if (!prompt) return null;
	const existing = (screening?.responses || []).find((r) => r.promptId === prompt.id) ?? null;
	const captured = screening?.responses?.length || 0;
	const next = () => {
		if (index < prompts.length - 1) setIndex(index + 1);
		else setComplete(true);
	};
	if (complete) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageContainer, {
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow mt-8",
					children: screening.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "mt-3 text-3xl md:text-4xl",
					children: [prompts.length, " signals captured."]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground",
					children: [
						"The assessment now has an early sense of how AI sits within the institution. The next stage explores each domain in turn, beginning with D01 · ",
						domainNames.D01,
						"."
					]
				}),
				screening.earlySignal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10 text-left",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightCard, {
						kind: "early",
						title: screening.earlySignal.title,
						children: screening.earlySignal.body
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 flex flex-wrap items-center justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => {
							setComplete(false);
							setIndex(0);
						},
						children: "Review signals"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						className: "h-11 px-6 text-[15px]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/assessment/$domain",
							params: { domain: "D01" },
							children: ["Begin D01 · Institutional Strategy ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
						})
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "narrow",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalProgress, {
					label: screening.title,
					caption: `${captured} of ${prompts.length} signals captured`,
					current: captured,
					total: prompts.length
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveIndicator, { state: save.isPending ? "saving" : "saved" })]
			}),
			index === 0 && captured === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 max-w-2xl text-[15px] leading-relaxed text-muted-foreground",
				children: screening.intro
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QuestionCard, {
					variant: "hero",
					eyebrow: prompt.theme,
					theme: `Signal ${index + 1}`,
					question: prompt.prompt,
					help: prompt.help,
					className: "animate-in fade-in-0 slide-in-from-bottom-1 duration-300",
					footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						className: "text-muted-foreground",
						onClick: () => setIndex((i) => Math.max(0, i - 1)),
						disabled: index === 0,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), " Previous signal"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [!existing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Select a response to continue"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							className: "h-10 px-5",
							onClick: next,
							disabled: !existing,
							children: [
								index === prompts.length - 1 ? "Complete pulse" : "Next signal",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})
							]
						})]
					})] }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsePanel, {
						prompt,
						existing,
						saving: save.isPending,
						onSave: (input) => save.mutate({
							promptId: prompt.id,
							...input
						}),
						autosaveChoices: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponseControls, {
						prompt,
						existing,
						onSave: (input) => save.mutate({
							promptId: prompt.id,
							...input
						}),
						className: "mt-3"
					})]
				}, prompt.id), screening.earlySignal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "animate-in fade-in-0 duration-500",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightCard, {
						kind: "early",
						title: screening.earlySignal.title,
						children: screening.earlySignal.body
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-xs text-muted-foreground",
				children: prompts.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setIndex(i),
					className: cn("inline-flex cursor-pointer items-center gap-2 underline-offset-4 hover:underline", i === index && "text-foreground"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 rounded-full", responded.has(p.id) ? "bg-navy" : i === index ? "bg-blue" : "bg-border") }), p.theme]
				}) }, p.id))
			})
		]
	});
}
//#endregion
export { PulsePage as component };
