import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { S as useSaveMetricScoring, _ as queries, g as maturityLabels, h as inScopeDomains, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { a as SelectField, n as Field, s as TextArea } from "./form-field-dhfrqQ5e.mjs";
import { t as Button } from "./button-PJVP9td7.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel } from "./panel-DSIrNeT6.mjs";
import { t as Chip } from "./insight-card-qJj05vHO.mjs";
import { t as SegmentedControl } from "./segmented-control-k0oDvWaB.mjs";
import { t as Route } from "./assessor._id.scoring-Bt0bd0c5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.scoring-V8Rh96tl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var statusTone = {
	unscored: {
		tone: "neutral",
		label: "Unscored"
	},
	draft: {
		tone: "blue",
		label: "Draft"
	},
	scored: {
		tone: "teal",
		label: "Scored"
	},
	review: {
		tone: "amber",
		label: "Review"
	},
	not_applicable: {
		tone: "rose",
		label: "N/A"
	}
};
var levels = [
	0,
	1,
	2,
	3,
	4,
	5
];
var evidenceLevels = [
	"E0",
	"E1",
	"E2",
	"E3",
	"E4"
];
function ScoringPage() {
	const { id } = Route.useParams();
	const { data: metrics } = useSuspenseQuery(queries.metricScoring(id));
	const [domain, setDomain] = (0, import_react.useState)("D01");
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const list = metrics.filter((m) => m.domainCode === domain);
	const selected = metrics.find((m) => m.metricId === selectedId) ?? list[0] ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "wide",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Metric scoring",
			title: "Maturity · Implementation · Outcome",
			lede: "Each construct is recorded separately on the 0–5 scale. Respondent answers do not produce these values mechanically; assessors interpret responses and evidence against the domain anchors. Aggregation happens in a score run.",
			meta: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedControl, {
				options: inScopeDomains.map((d) => ({
					value: d,
					label: d
				})),
				value: domain,
				onChange: (v) => {
					setDomain(v);
					setSelectedId(null);
				},
				ariaLabel: "Domain"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_28rem]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[40rem] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border bg-ivory-deep/60 text-left text-[11px] uppercase tracking-[0.1em] text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-5 py-3 font-semibold",
								children: "Metric"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 text-center font-semibold",
								children: "M"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 text-center font-semibold",
								children: "I"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 text-center font-semibold",
								children: "O"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 text-center font-semibold",
								children: "E"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-semibold",
								children: "Flags"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-border",
						children: list.map((m) => {
							const st = statusTone[m.status];
							const active = selected?.metricId === m.metricId;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								onClick: () => setSelectedId(m.metricId),
								className: cn("cursor-pointer hover:bg-ivory-deep/40", active && "bg-navy/[0.04]"),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-5 py-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block font-mono text-[11px] text-muted-foreground",
											children: m.metricId
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-foreground",
											children: m.metricName
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { v: m.maturity }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { v: m.implementation }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-3 text-center font-mono text-xs",
										children: m.outcomeNotApplicable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "N/A"
										}) : m.outcome ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "·"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-3 text-center font-mono text-xs text-muted-foreground",
										children: m.evidenceLevel ?? "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
											tone: st.tone,
											children: st.label
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1",
											children: m.flags.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
												tone: f.severity === "high" ? "rose" : f.severity === "review" ? "amber" : "neutral",
												title: f.label,
												children: f.code
											}, f.code))
										})
									})
								]
							}, m.metricId);
						})
					})]
				})
			}), selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricEditor, {
				assessmentId: id,
				metric: selected
			}, selected.metricId)]
		})]
	});
}
function Cell({ v }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
		className: "px-3 py-3 text-center font-mono text-xs",
		children: v ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground",
			children: "·"
		})
	});
}
function MetricEditor({ assessmentId, metric }) {
	const save = useSaveMetricScoring(assessmentId);
	const [form, setForm] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => setForm({}), [metric.metricId]);
	const v = {
		...metric,
		...form
	};
	const set = (k, val) => setForm((f) => ({
		...f,
		[k]: val
	}));
	const dirty = Object.keys(form).length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		className: "xl:sticky xl:top-24 xl:self-start",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-b border-border px-6 py-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-[11px] text-muted-foreground",
					children: metric.metricId
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 font-sans text-[15px] font-semibold tracking-normal text-foreground",
					children: metric.metricName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-muted-foreground",
					children: [
						metric.capabilityArea,
						" · ",
						metric.measurementMethod
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6 px-6 py-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Applicable to this institution",
					hint: "N/A requires genuine contextual inapplicability and a documented rationale. Missing evidence or data is not N/A.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedControl, {
						options: [{
							value: "yes",
							label: "Applicable"
						}, {
							value: "no",
							label: "Not applicable"
						}],
						value: v.applicable ? "yes" : "no",
						onChange: (x) => set("applicable", x === "yes")
					})
				}),
				v.applicable === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "N/A rationale",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
						rows: 3,
						value: v.notApplicableRationale ?? "",
						onChange: (e) => set("notApplicableRationale", e.target.value),
						placeholder: "Why this metric cannot apply to an institution of this type…"
					})
				}),
				v.applicable !== false && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelPicker, {
						label: "Maturity (M)",
						value: v.maturity ?? null,
						onChange: (x) => set("maturity", x)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelPicker, {
						label: "Implementation depth (I)",
						value: v.implementation ?? null,
						onChange: (x) => set("implementation", x)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelPicker, {
								label: "Outcome (O)",
								value: v.outcome ?? null,
								onChange: (x) => {
									set("outcome", x);
									set("outcomeNotApplicable", false);
								},
								disabled: !!v.outcomeNotApplicable
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex cursor-pointer items-start gap-2.5 text-[13px] text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									className: "mt-0.5",
									checked: !!v.outcomeNotApplicable,
									onChange: (e) => {
										set("outcomeNotApplicable", e.target.checked);
										if (e.target.checked) set("outcome", null);
									}
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Outcome legitimately not applicable for this metric",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-[11px]",
										children: "Distinct from a blank outcome. A blank outcome is treated as incomplete, not as N/A."
									})
								] })]
							}),
							v.outcomeNotApplicable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
								rows: 2,
								value: v.outcomeNotApplicableRationale ?? "",
								onChange: (e) => set("outcomeNotApplicableRationale", e.target.value),
								placeholder: "Why outcome cannot be observed for this metric…"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Evidence level supporting this score",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectField, {
							options: evidenceLevels.map((l) => ({
								value: l,
								label: l
							})),
							value: v.evidenceLevel ?? null,
							onChange: (x) => set("evidenceLevel", x),
							placeholder: "Select E0–E4"
						})
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Rationale",
					hint: "Required for every scored or N/A metric. Reference the responses and evidence relied upon.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
						rows: 4,
						value: v.rationale ?? "",
						onChange: (e) => set("rationale", e.target.value)
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-1.5",
					children: [metric.linkedResponseIds.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, { children: r }, r)), metric.linkedEvidenceIds.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						tone: "teal",
						children: e
					}, e))]
				}),
				metric.engine && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md border border-border bg-ivory-deep/40 px-4 py-3 text-xs text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-medium text-foreground",
							children: [
								"Latest run ",
								metric.engine.runId,
								":"
							]
						}),
						" ",
						"metric score ",
						metric.engine.metricScore ?? "—",
						" · ",
						metric.engine.validation
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 border-t border-border pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: save.isSuccess && !dirty ? "Saved" : dirty ? "Unsaved changes" : ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "h-9",
							disabled: !dirty || save.isPending,
							onClick: () => save.mutate({
								metricId: metric.metricId,
								input: {
									...form,
									status: "draft"
								}
							}, { onSuccess: () => setForm({}) }),
							children: "Save draft"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "h-9",
							disabled: save.isPending || !(v.rationale ?? "").trim(),
							onClick: () => save.mutate({
								metricId: metric.metricId,
								input: {
									...form,
									status: v.applicable === false ? "not_applicable" : "scored"
								}
							}, { onSuccess: () => setForm({}) }),
							children: v.applicable === false ? "Record N/A" : "Record score"
						})]
					})]
				})
			]
		})]
	});
}
function LevelPicker({ label, value, onChange, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("grid grid-cols-6 gap-1.5", disabled && "pointer-events-none opacity-40"),
			role: "radiogroup",
			"aria-label": label,
			children: levels.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "radio",
				"aria-checked": value === l,
				onClick: () => onChange(l),
				className: cn("flex h-12 cursor-pointer flex-col items-center justify-center rounded-md border text-center transition-colors", value === l ? "border-navy bg-navy text-primary-foreground" : "border-border text-foreground hover:border-navy/40"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-serif text-base leading-none",
					children: l
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("mt-1 text-[9px] uppercase tracking-[0.08em]", value === l ? "text-primary-foreground/80" : "text-muted-foreground"),
					children: maturityLabels[l]
				})]
			}, l))
		})
	});
}
//#endregion
export { ScoringPage as component };
