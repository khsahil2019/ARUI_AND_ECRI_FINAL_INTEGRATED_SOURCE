import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { N as Info, bt as ArrowLeft, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { C as useSaveProfile, _ as queries, n as PagePending, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { n as AnswerCardGroup } from "./answer-card-Be_EM7UB.mjs";
import { c as TextInput, n as Field } from "./form-field-dhfrqQ5e.mjs";
import { t as Button } from "./button-PJVP9td7.mjs";
import { i as StepList, n as SaveIndicator } from "./progress-J_BgIH2C.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel } from "./panel-DSIrNeT6.mjs";
import { t as SegmentedControl } from "./segmented-control-k0oDvWaB.mjs";
import { t as Route } from "./ecri.profile-Dum2owar.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.profile-DmCLTYSm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EcriProfilePage() {
	const assessmentId = Route.useRouteContext()?.assessmentId;
	const { data: form } = useQuery(queries.profileForm());
	const { data: profile } = useQuery({
		...queries.profile(assessmentId || ""),
		enabled: !!assessmentId
	});
	const save = useSaveProfile(assessmentId || "");
	const [step, setStep] = (0, import_react.useState)(0);
	const [values, setValues] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (profile?.values) setValues(profile.values);
	}, [profile?.values]);
	const pending = (0, import_react.useRef)({});
	const timer = (0, import_react.useRef)(null);
	const flush = () => {
		if (Object.keys(pending.current).length === 0) return;
		const batch = pending.current;
		pending.current = {};
		save.mutate(batch);
	};
	(0, import_react.useEffect)(() => () => {
		if (timer.current) clearTimeout(timer.current);
		flush();
	}, []);
	if (!form || !profile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {});
	const set = (id, v) => {
		setValues((s) => ({
			...s,
			[id]: v
		}));
		pending.current[id] = v;
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(flush, 500);
	};
	const steps = form.steps;
	const current = steps[step];
	const isLast = step === steps.length - 1;
	const stepComplete = (i) => steps[i].fields.every((f) => !f.required || filled(values[f.id]));
	const completed = steps.filter((_, i) => stepComplete(i)).map((s) => s.id);
	const saveState = save.isPending || Object.keys(pending.current).length ? "saving" : "saved";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		eyebrow: "ECRI Institutional & WIL Profile",
		title: "Employability Context & Industry Baseline",
		lede: "A short guided calibration. ECRI uses this context to calibrate required employability benchmarks, WIL internship proportionality, and regional hiring targets.",
		meta: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveIndicator, {
			state: saveState,
			...profile.updatedAt ? { time: "recently" } : {}
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-10 grid gap-10 lg:grid-cols-[15rem_1fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "lg:sticky lg:top-24 lg:self-start",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow mb-3 px-3 text-emerald-800",
					children: "Setup Parameters"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepList, {
					steps,
					currentIndex: step,
					completed,
					onSelect: setStep
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex gap-3 rounded-md border border-emerald-200 bg-emerald-50/40 px-4 py-3.5 text-[13px] leading-relaxed text-emerald-950 shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "mt-0.5 size-4 shrink-0 text-emerald-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "These context parameters calibrate the required employability maturity target without penalizing degree specialization." })]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-3xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "eyebrow mb-2 text-emerald-800",
							children: [
								"Step ",
								step + 1,
								" of ",
								steps.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl text-foreground md:text-3xl",
							children: current.label || current.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: current.description
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-10 animate-in fade-in-0 slide-in-from-bottom-1 duration-300",
					children: [current.fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileField, {
						field: f,
						value: values[f.id] ?? null,
						onChange: (v) => set(f.id, v)
					}, f.id)), isLast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
						tone: "muted",
						className: "px-5 py-4 text-sm leading-relaxed text-muted-foreground border-emerald-100",
						children: "Once your ECRI profile is confirmed, proceed to Orientation and the Placement Pulse."
					})]
				}, current.id),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						onClick: () => setStep((s) => Math.max(0, s - 1)),
						disabled: step === 0,
						className: "text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), " Back"]
					}), isLast ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						className: "h-11 px-6 text-[15px] bg-emerald-600 text-white hover:bg-emerald-700",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/ecri/orientation",
							onClick: flush,
							children: ["Continue to ECRI Orientation ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "lg",
						className: "h-11 px-6 text-[15px] bg-emerald-600 text-white hover:bg-emerald-700",
						onClick: () => setStep((s) => Math.min(steps.length - 1, s + 1)),
						children: ["Continue ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
					})]
				})
			]
		})]
	})] });
}
function filled(v) {
	if (Array.isArray(v)) return v.length > 0;
	return v !== null && v !== void 0 && v !== "";
}
function ProfileField({ field, value, onChange }) {
	const opts = field.options ?? [];
	const label = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [field.label, !field.required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ml-2 text-xs font-normal text-muted-foreground",
		children: "Optional"
	})] });
	switch (field.type) {
		case "text": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label,
			hint: field.hint,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
				value: typeof value === "string" ? value : "",
				onChange: (e) => onChange(e.target.value),
				"aria-label": field.label
			})
		});
		case "single": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label,
			hint: field.hint,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnswerCardGroup, {
				options: opts,
				value: typeof value === "string" ? value : null,
				onChange,
				columns: 2,
				size: "compact",
				ariaLabel: field.label
			})
		});
		case "band": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label,
			hint: field.hint,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedControl, {
				options: opts,
				value: typeof value === "string" ? value : null,
				onChange,
				ariaLabel: field.label
			})
		});
		case "multi": {
			const selected = Array.isArray(value) ? value : [];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label,
				hint: field.hint,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					role: "group",
					"aria-label": field.label,
					children: opts.map((o) => {
						const on = selected.includes(o.value);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": on,
							onClick: () => onChange(on ? selected.filter((s) => s !== o.value) : [...selected, o.value]),
							className: cn("cursor-pointer rounded-md border px-3.5 py-2 text-sm font-medium transition-colors", on ? "border-emerald-700 bg-emerald-700 text-white" : "border-border bg-card text-foreground hover:border-emerald-600"),
							children: o.label
						}, o.value);
					})
				})
			});
		}
		case "scale5": {
			const n = typeof value === "number" ? value : null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label,
				hint: field.hint,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border bg-card p-4 shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-5 gap-2",
						role: "radiogroup",
						"aria-label": field.label,
						children: [
							1,
							2,
							3,
							4,
							5
						].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "radio",
							"aria-checked": n === v,
							onClick: () => onChange(v),
							className: cn("h-11 cursor-pointer rounded-md border font-serif text-lg transition-colors", n === v ? "border-emerald-700 bg-emerald-700 text-white" : "border-border text-foreground hover:border-emerald-600"),
							children: v
						}, v))
					}), field.scaleEnds && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex justify-between text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: field.scaleEnds.low }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: field.scaleEnds.high })]
					})]
				})
			});
		}
	}
}
//#endregion
export { EcriProfilePage as component };
