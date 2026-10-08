import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { St as ArrowDown, ct as Check, gt as Ban, n as X, nt as CircleQuestionMark, st as ChevronDown, v as Plus, vt as ArrowUp } from "../_libs/lucide-react.mjs";
import { t as AnswerCard } from "./answer-card-Be_EM7UB.mjs";
import { a as SelectField, c as TextInput, i as SegmentedChoice, l as yesNoUnsureOptions, n as Field, o as ShortText, r as MonthInput, t as ChipGroup } from "./form-field-dhfrqQ5e.mjs";
import { t as Button } from "./button-PJVP9td7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/response-controls-B21fNpgy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Small contextual-help disclosure. */
function WhyAsking({ label = "Why are we asking?", children, className }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("text-sm", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setOpen((o) => !o),
			"aria-expanded": open,
			className: "inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-blue underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
			children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: cn("size-3.5 transition-transform", open && "rotate-180") })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out", open ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "max-w-xl rounded-md border-l-2 border-blue/40 bg-blue-soft/40 px-4 py-3 text-[13.5px] leading-relaxed text-foreground/80",
					children
				})
			})
		})]
	});
}
function QuestionCard({ eyebrow, theme, question, help, helpLabel, children, footer, className, variant = "default" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: cn("rounded-xl border border-border bg-card shadow-card", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("px-6 pt-7 md:px-10 md:pt-10", variant === "hero" && "md:px-14 md:pt-14"),
				children: [
					(eyebrow || theme) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-5 flex flex-wrap items-center gap-x-3 gap-y-1",
						children: [
							eyebrow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "eyebrow text-foreground/70",
								children: eyebrow
							}),
							eyebrow && theme && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-border",
								children: "·"
							}),
							theme && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: theme
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: cn("max-w-3xl text-foreground", variant === "hero" ? "text-3xl leading-[1.18] md:text-[2.5rem]" : "text-2xl leading-snug md:text-[1.75rem]"),
						children: question
					}),
					help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhyAsking, {
						label: helpLabel,
						className: "mt-4",
						children: help
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("px-6 pb-7 pt-7 md:px-10 md:pb-10", variant === "hero" && "md:px-14 md:pb-12"),
				children
			}),
			footer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center justify-between gap-4 border-t border-border px-6 py-4 md:px-10",
				children: footer
			})
		]
	});
}
var OTHER_VALUE = "__other__";
/**
* Presentation framework renderer.
*
* Principle: STRUCTURED INPUT FIRST. Free text appears only as bounded
* `short_text` (institution-specific names, one-line nuance) or as a
* `narrative` field that carries its own methodology justification. There is
* no unbounded textarea anywhere in the respondent experience.
*
* Renders whichever `PromptPresentation` the backend chose and reports a
* structured value back (shapes documented in src/api/types.ts).
*
* onChange(value, { commit }) — `commit` is true for discrete selections that
* can be persisted immediately; false while the respondent is typing.
*/
var asRec = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
var asStr = (v) => typeof v === "string" ? v : "";
var asArr = (v) => Array.isArray(v) ? v : [];
var otherOption = {
	value: OTHER_VALUE,
	label: "Other"
};
function PromptInput({ presentation, value, onChange, priorRows, disabled }) {
	const commit = (v) => onChange(v, { commit: true });
	const type = (v) => onChange(v, { commit: false });
	switch (presentation.kind) {
		case "single_choice": {
			const v = typeof value === "string" ? { choice: value } : asRec(value);
			const options = presentation.allowOther ? [...presentation.options, otherOption] : presentation.options;
			const hasExtras = presentation.allowOther || presentation.nuance;
			const emit = (next, meta) => hasExtras ? onChange(next, { commit: meta }) : onChange(next.choice, { commit: meta });
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "radiogroup",
						className: "grid gap-2.5",
						children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnswerCard, {
							option: o,
							selected: v.choice === o.value,
							onSelect: (c) => emit({
								...v,
								choice: c
							}, true)
						}, o.value))
					}),
					presentation.allowOther && v.choice === "__other__" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
						value: v.other ?? "",
						maxLength: 80,
						placeholder: "Describe briefly",
						ariaLabel: "Other — please specify",
						disabled,
						onChange: (t) => emit({
							...v,
							other: t
						}, false)
					}),
					presentation.nuance && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NuanceField, {
						def: presentation.nuance,
						value: v.nuance ?? "",
						disabled,
						onChange: (t) => emit({
							...v,
							nuance: t
						}, false)
					}),
					presentation.provisionalOptions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProvisionalNote, {})
				]
			});
		}
		case "multi_choice": {
			const raw = asRec(value);
			const v = {
				selected: asArr(Array.isArray(value) ? value : raw["selected"]),
				other: asStr(raw["other"]),
				nuance: asStr(raw["nuance"])
			};
			const options = presentation.allowOther ? [...presentation.options, otherOption] : presentation.options;
			const full = presentation.max !== void 0 && v.selected.length >= presentation.max;
			const toggle = (val) => {
				const on = v.selected.includes(val);
				if (!on && full) return;
				commit({
					...v,
					selected: on ? v.selected.filter((s) => s !== val) : [...v.selected, val]
				});
			};
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: options.map((o) => {
							const on = v.selected.includes(o.value);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "checkbox",
								"aria-checked": on,
								disabled: disabled || !on && full,
								onClick: () => toggle(o.value),
								className: cn("flex cursor-pointer items-start gap-3 rounded-lg border bg-card px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", on ? "border-navy bg-navy/[0.035]" : "border-border hover:border-navy/40"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckBox, { on }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm font-medium text-foreground",
										children: o.label
									}), o.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-0.5 block text-xs leading-relaxed text-muted-foreground",
										children: o.description
									})]
								})]
							}, o.value);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							v.selected.length,
							" selected",
							presentation.max !== void 0 && ` · up to ${presentation.max}`
						]
					}),
					presentation.allowOther && v.selected.includes("__other__") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
						value: v.other,
						maxLength: 80,
						placeholder: "Other — describe briefly",
						ariaLabel: "Other — please specify",
						disabled,
						onChange: (t) => type({
							...v,
							other: t
						})
					}),
					presentation.nuance && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NuanceField, {
						def: presentation.nuance,
						value: v.nuance,
						disabled,
						onChange: (t) => type({
							...v,
							nuance: t
						})
					}),
					presentation.provisionalOptions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProvisionalNote, {})
				]
			});
		}
		case "ranked_list": {
			const items = asRec(value)["items"] ?? [];
			const options = presentation.allowOther ? [...presentation.options, otherOption] : presentation.options;
			const taken = new Set(items.map((i) => i.value).filter((x) => x !== OTHER_VALUE));
			const update = (next, meta = true) => onChange({ items: next }, { commit: meta });
			const move = (i, dir) => {
				const next = [...items];
				const j = i + dir;
				if (j < 0 || j >= next.length) return;
				[next[i], next[j]] = [next[j], next[i]];
				update(next);
			};
			const canAdd = items.length < presentation.count;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[13px] text-muted-foreground",
						children: [
							"Choose up to ",
							presentation.count,
							", most significant first. Use the arrows to reorder."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "space-y-2.5",
						children: items.map((item, i) => {
							const label = options.find((o) => o.value === item.value)?.label ?? item.value;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "rounded-lg border border-border bg-card p-4 shadow-card",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-6 shrink-0 font-serif text-2xl leading-none text-navy",
											children: i + 1
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1 space-y-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[15px] font-medium text-foreground",
													children: label
												}), item.value === "__other__" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
													value: item.other ?? "",
													maxLength: 80,
													placeholder: `${presentation.itemLabel} — describe briefly`,
													ariaLabel: `${presentation.itemLabel} ${i + 1} — other`,
													disabled,
													onChange: (t) => update(items.map((x, xi) => xi === i ? {
														...x,
														other: t
													} : x), false),
													className: "min-w-[16rem] flex-1"
												})]
											}), presentation.itemFields && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldGrid, {
												fields: presentation.itemFields,
												value: item,
												disabled,
												onChange: (next, meta) => update(items.map((x, xi) => xi === i ? {
													...next,
													value: x.value,
													...x.other !== void 0 ? { other: x.other } : {}
												} : x), meta)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex shrink-0 flex-col items-center gap-0.5 text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
													label: "Move up",
													disabled: disabled || i === 0,
													onClick: () => move(i, -1),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
													label: "Move down",
													disabled: disabled || i === items.length - 1,
													onClick: () => move(i, 1),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "size-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
													label: "Remove",
													disabled,
													onClick: () => update(items.filter((_, xi) => xi !== i)),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
												})
											]
										})
									]
								})
							}, i);
						})
					}),
					canAdd && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-dashed border-input p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mb-2 text-xs font-medium text-muted-foreground",
							children: [
								"Add ",
								presentation.itemLabel.toLowerCase(),
								" ",
								items.length + 1
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: options.filter((o) => !taken.has(o.value)).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled,
								onClick: () => update([...items, { value: o.value }]),
								className: "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-input bg-card px-3 py-1.5 text-[13px] text-foreground transition-colors hover:border-navy/50 hover:bg-ivory-deep/40 disabled:opacity-50",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3 text-muted-foreground" }),
									" ",
									o.label
								]
							}, o.value))
						})]
					}),
					presentation.provisionalOptions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProvisionalNote, {})
				]
			});
		}
		case "process_steps": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordList, {
			value: { rows: Array.isArray(value) ? value : asRec(value)["rows"] },
			onChange: (v, m) => onChange(v.rows, m),
			fields: presentation.stepFields,
			recordLabel: presentation.stepLabel,
			min: presentation.min ?? 1,
			max: presentation.max,
			numbered: true,
			disabled,
			provisional: presentation.provisionalOptions
		});
		case "records": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordList, {
			value,
			onChange,
			fields: presentation.fields,
			recordLabel: presentation.recordLabel,
			min: presentation.min ?? 1,
			max: presentation.max,
			noneOption: presentation.noneOption,
			disabled,
			provisional: presentation.provisionalOptions
		});
		case "numbers": {
			const raw = asRec(value);
			const values = raw["values"] ?? (Object.keys(raw).length && !("values" in raw) && !("precision" in raw) ? raw : {});
			const precision = asStr(raw["precision"]);
			const setNum = (id, n) => type({
				values: {
					...values,
					[id]: n
				},
				precision
			});
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					presentation.period && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: ["Period: ", presentation.period]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-5 sm:grid-cols-2",
						children: presentation.fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: f.label,
							hint: f.hint,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
								type: "number",
								inputMode: "numeric",
								min: 0,
								disabled,
								value: values[f.id] ?? "",
								onChange: (e) => setNum(f.id, e.target.value === "" ? null : Number(e.target.value)),
								"aria-label": f.label,
								className: "max-w-[12rem]"
							})
						}, f.id))
					}),
					presentation.precision && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "These figures are",
						hint: "Approximate figures are acceptable where exact counts are not held centrally.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedChoice, {
							options: precisionOptions,
							value: precision || null,
							disabled,
							onChange: (p) => commit({
								values,
								precision: p
							}),
							ariaLabel: "Precision of figures"
						})
					})
				]
			});
		}
		case "structured_form": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldGrid, {
				fields: presentation.fields,
				value: asRec(value),
				disabled,
				onChange: (v, meta) => onChange(v, { commit: meta })
			}), presentation.provisionalOptions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProvisionalNote, {})]
		});
		case "matrix": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Matrix, {
			presentation,
			value,
			onChange,
			priorRows,
			disabled
		});
		case "evidence_request": {
			const v = asRec(value);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: presentation.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground shadow-card",
							children: item
						}, item))
					}),
					presentation.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] leading-relaxed text-muted-foreground",
						children: presentation.note
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "checkbox",
						"aria-checked": !!v.acknowledged,
						disabled,
						onClick: () => commit({
							...v,
							acknowledged: !v.acknowledged
						}),
						className: cn("flex w-full cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors", v.acknowledged ? "border-navy bg-navy/[0.035]" : "border-border hover:border-navy/40"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckBox, { on: !!v.acknowledged }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-foreground",
							children: "We will provide these through the Evidence workspace"
						})]
					}),
					presentation.noteField && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NuanceField, {
						def: presentation.noteField,
						value: v.note ?? "",
						disabled,
						onChange: (t) => type({
							...v,
							note: t
						})
					})
				]
			});
		}
	}
}
var precisionOptions = [
	{
		value: "exact",
		label: "Exact, from central records"
	},
	{
		value: "approximate",
		label: "Approximate"
	},
	{
		value: "partial",
		label: "Partly known"
	}
];
function ProvisionalNote() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-[11px] text-muted-foreground",
		children: "Response options for this question are provisional and will be confirmed by the methodology team."
	});
}
function CheckBox({ on }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("mt-[3px] flex size-4 shrink-0 items-center justify-center rounded-[3px] border", on ? "border-navy bg-navy" : "border-input bg-background"),
		children: on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 bg-primary-foreground" })
	});
}
function IconButton({ label, onClick, disabled, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		title: label,
		disabled,
		onClick,
		className: "cursor-pointer rounded p-1 hover:bg-ivory-deep/70 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30",
		children
	});
}
function NuanceField({ def, value, onChange, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: def.label,
		optional: true,
		hint: def.hint,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
			value,
			maxLength: def.maxLength,
			placeholder: def.placeholder,
			ariaLabel: def.label,
			disabled,
			lines: def.maxLength > 120 ? 2 : 1,
			onChange
		})
	});
}
/** Renders one FieldDef against a record and writes back into that record. */
function FieldControl({ def, record, onChange, disabled }) {
	const set = (patch, commit) => onChange({
		...record,
		...patch
	}, commit);
	const otherKey = `${def.id}_other`;
	switch (def.type) {
		case "select": {
			const options = def.allowOther ? [...def.options, otherOption] : def.options;
			const v = asStr(record[def.id]);
			const compact = options.length <= 3 && options.every((o) => o.label.length <= 14);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedChoice, {
					options,
					value: v || null,
					disabled,
					onChange: (c) => set({ [def.id]: c }, true),
					ariaLabel: def.label
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectField, {
					options,
					value: v || null,
					onChange: (c) => set({ [def.id]: c }, true),
					ariaLabel: def.label
				}), def.allowOther && v === "__other__" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
					value: asStr(record[otherKey]),
					maxLength: 80,
					placeholder: "Other — describe briefly",
					ariaLabel: `${def.label} — other`,
					disabled,
					onChange: (t) => set({ [otherKey]: t }, false)
				})]
			});
		}
		case "multi_select": {
			const options = def.allowOther ? [...def.options, otherOption] : def.options;
			const v = asArr(record[def.id]);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipGroup, {
					options,
					value: v,
					max: def.max,
					disabled,
					onChange: (next) => set({ [def.id]: next }, true),
					ariaLabel: def.label
				}), def.allowOther && v.includes("__other__") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
					value: asStr(record[otherKey]),
					maxLength: 80,
					placeholder: "Other — describe briefly",
					ariaLabel: `${def.label} — other`,
					disabled,
					onChange: (t) => set({ [otherKey]: t }, false)
				})]
			});
		}
		case "yes_no_unsure": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedChoice, {
			options: yesNoUnsureOptions,
			value: asStr(record[def.id]) || null,
			disabled,
			onChange: (c) => set({ [def.id]: c }, true),
			ariaLabel: def.label
		});
		case "short_text": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
			value: asStr(record[def.id]),
			maxLength: def.maxLength,
			placeholder: def.placeholder,
			ariaLabel: def.label,
			disabled,
			lines: def.maxLength > 120 ? 2 : 1,
			onChange: (t) => set({ [def.id]: t }, false)
		});
		case "narrative": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
				value: asStr(record[def.id]),
				maxLength: def.maxLength,
				placeholder: def.placeholder,
				ariaLabel: def.label,
				disabled,
				lines: 3,
				onChange: (t) => set({ [def.id]: t }, false)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[11px] text-muted-foreground",
				children: ["Why we ask for this in your own words: ", def.justification]
			})]
		});
		case "number": {
			const n = record[def.id];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					type: "number",
					inputMode: "numeric",
					min: 0,
					disabled,
					value: typeof n === "number" ? n : "",
					onChange: (e) => set({ [def.id]: e.target.value === "" ? null : Number(e.target.value) }, false),
					"aria-label": def.label,
					className: "max-w-[10rem]"
				}), def.unit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm text-muted-foreground",
					children: def.unit
				})]
			});
		}
		case "period":
			if (def.range) {
				const p = asRec(record[def.id]);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthInput, {
							value: p.from ?? "",
							ariaLabel: `${def.label} — from`,
							disabled,
							onChange: (m) => set({ [def.id]: {
								...p,
								from: m
							} }, true)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted-foreground",
							children: "to"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthInput, {
							value: p.to ?? "",
							ariaLabel: `${def.label} — to`,
							disabled,
							onChange: (m) => set({ [def.id]: {
								...p,
								to: m
							} }, true)
						})
					]
				});
			}
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthInput, {
				value: asStr(record[def.id]),
				ariaLabel: def.label,
				disabled,
				onChange: (m) => set({ [def.id]: m }, true)
			});
	}
}
function FieldGrid({ fields, value, onChange, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 md:grid-cols-2",
		children: fields.map((f) => {
			const wide = f.type === "multi_select" || f.type === "narrative" || f.type === "short_text" && f.maxLength > 120;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: f.label,
				hint: f.hint,
				optional: f.optional,
				className: cn(wide && "md:col-span-2"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldControl, {
					def: f,
					record: value,
					onChange,
					disabled
				})
			}, f.id);
		})
	});
}
function RecordList({ value, onChange, fields, recordLabel, min, max, numbered, noneOption, disabled, provisional }) {
	const raw = asRec(value);
	const none = raw["none"] === true;
	const stored = Array.isArray(value) ? value : raw["rows"] ?? [];
	const rows = stored.length ? stored : none ? [] : Array.from({ length: min }, () => ({}));
	const emit = (nextRows, nextNone, commit) => onChange({
		none: nextNone,
		rows: nextRows
	}, { commit });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			noneOption && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "checkbox",
				"aria-checked": none,
				disabled,
				onClick: () => emit(none ? [] : [], !none, true),
				className: cn("flex w-full cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors", none ? "border-navy bg-navy/[0.035]" : "border-dashed border-input hover:border-navy/40"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckBox, { on: none }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-foreground",
						children: noneOption
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-auto hidden text-xs text-muted-foreground sm:inline",
						children: "A legitimate answer — recorded as such"
					})
				]
			}),
			!none && rows.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-card p-4 shadow-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "eyebrow text-foreground/70",
						children: [
							recordLabel,
							" ",
							numbered || rows.length > 1 ? i + 1 : ""
						]
					}), rows.length > min && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => emit(rows.filter((_, ri) => ri !== i), false, true),
						disabled,
						className: "inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground",
						"aria-label": `Remove ${recordLabel} ${i + 1}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" }), " Remove"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldGrid, {
					fields,
					value: row,
					disabled,
					onChange: (next, commit) => emit(rows.map((r, ri) => ri === i ? next : r), false, commit)
				})]
			}, i)),
			!none && (max === void 0 || rows.length < max) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => emit([...rows, {}], false, true),
				disabled,
				className: "inline-flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-input px-4 py-2.5 text-sm font-medium text-muted-foreground hover:border-navy/50 hover:text-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }),
					" Add ",
					recordLabel.toLowerCase()
				]
			}),
			provisional && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProvisionalNote, {})
		]
	});
}
function Matrix({ presentation, value, onChange, priorRows, disabled }) {
	const current = value?.rows ?? [];
	const src = presentation.rows;
	const editable = src.source === "respondent" || src.source === "respondent_select";
	let rows;
	if (editable) rows = current;
	else rows = (src.source === "fixed" ? src.items : priorRows ?? []).map((o) => current.find((r) => r.id === o.value) ?? {
		id: o.value,
		label: o.label,
		cells: {}
	});
	const update = (next, commit = true) => onChange({ rows: next }, { commit });
	const setCell = (id, col, val, commit) => update(rows.map((r) => r.id === id ? {
		...r,
		cells: {
			...r.cells,
			[col]: val
		}
	} : r), commit);
	const rowLabel = src.source === "fixed" ? "" : src.rowLabel;
	const stacked = presentation.columns.some((c) => c.type === "multi_select");
	if (src.source === "prior_response" && rows.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rounded-md border border-dashed border-input px-4 py-6 text-center text-sm text-muted-foreground",
		children: "This question builds on an earlier response that has not been recorded yet. Answer the earlier question first and this table will populate."
	});
	const selectOptions = src.source === "respondent_select" ? src.allowOther ? [...src.options, otherOption] : src.options : [];
	const taken = new Set(rows.map((r) => r.id).filter((id) => !id.startsWith(OTHER_VALUE)));
	const addRow = (o) => {
		if (src.source === "respondent_select" && o) {
			const id = o.value === "__other__" ? `${OTHER_VALUE}-${Date.now()}` : o.value;
			update([...rows, {
				id,
				label: o.label,
				cells: {}
			}]);
		} else update([...rows, {
			id: `r${Date.now()}`,
			label: "",
			cells: {}
		}]);
	};
	const rowHead = (r) => {
		if (src.source === "respondent") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
			value: r.label,
			maxLength: src.maxLength,
			placeholder: src.placeholder,
			ariaLabel: rowLabel,
			disabled,
			onChange: (t) => update(rows.map((x) => x.id === r.id ? {
				...x,
				label: t
			} : x), false)
		});
		if (src.source === "respondent_select" && r.id.startsWith("__other__")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
			value: r.other ?? "",
			maxLength: 60,
			placeholder: `Other ${rowLabel.toLowerCase()} — name it`,
			ariaLabel: `${rowLabel} — other`,
			disabled,
			onChange: (t) => update(rows.map((x) => x.id === r.id ? {
				...x,
				other: t
			} : x), false)
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block py-1.5 font-medium text-foreground",
			children: r.label
		});
	};
	const removeBtn = (r) => editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		disabled,
		onClick: () => update(rows.filter((x) => x.id !== r.id)),
		className: "cursor-pointer text-muted-foreground hover:text-foreground",
		"aria-label": `Remove ${r.label || rowLabel}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			rows.length === 0 && editable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-md border border-dashed border-input px-4 py-5 text-center text-sm text-muted-foreground",
				children: [
					"No ",
					rowLabel.toLowerCase(),
					" added yet.",
					" ",
					src.source === "respondent_select" ? "Pick from the list below." : "Add the first one below."
				]
			}),
			rows.length > 0 && stacked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2.5",
				children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-lg border border-border bg-card p-4 shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-0 flex-1",
							children: rowHead(r)
						}), removeBtn(r)]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 md:grid-cols-2",
						children: presentation.columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: c.label,
							className: cn(c.type === "multi_select" && "md:col-span-2"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatrixCell, {
								col: c,
								value: r.cells[c.id],
								disabled,
								onChange: (v, commit) => setCell(r.id, c.id, v, commit),
								rowLabel: r.label
							})
						}, c.id))
					})]
				}, r.id))
			}) : rows.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-lg border border-border bg-card shadow-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[40rem] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border bg-ivory-deep/60 text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground",
								children: rowLabel || "Item"
							}),
							presentation.columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: cn("px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground", c.type === "check" && "text-center"),
								children: c.label
							}, c.id)),
							editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "w-10" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-border",
						children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "min-w-[14rem] px-4 py-2 align-top",
								children: rowHead(r)
							}),
							presentation.columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: cn("px-3 py-2 align-top", c.type === "check" && "text-center"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatrixCell, {
									col: c,
									value: r.cells[c.id],
									disabled,
									onChange: (v, commit) => setCell(r.id, c.id, v, commit),
									rowLabel: r.label
								})
							}, c.id)),
							editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-3 align-top",
								children: removeBtn(r)
							})
						] }, r.id))
					})]
				})
			}) : null,
			src.source === "respondent_select" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-dashed border-input p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mb-2 text-xs font-medium text-muted-foreground",
					children: ["Add ", rowLabel.toLowerCase()]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: selectOptions.filter((o) => !taken.has(o.value)).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled,
						onClick: () => addRow(o),
						className: "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-input bg-card px-3 py-1.5 text-[13px] text-foreground transition-colors hover:border-navy/50 hover:bg-ivory-deep/40 disabled:opacity-50",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3 text-muted-foreground" }),
							" ",
							o.label
						]
					}, o.value))
				})]
			}),
			src.source === "respondent" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				disabled,
				onClick: () => addRow(),
				className: "inline-flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-input px-4 py-2.5 text-sm font-medium text-muted-foreground hover:border-navy/50 hover:text-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }),
					" Add ",
					rowLabel.toLowerCase()
				]
			}),
			presentation.provisionalOptions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProvisionalNote, {})
		]
	});
}
function MatrixCell({ col, value, onChange, disabled, rowLabel }) {
	const aria = `${col.label} — ${rowLabel}`;
	switch (col.type) {
		case "check": {
			const on = value === true;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				role: "checkbox",
				"aria-checked": on,
				"aria-label": aria,
				disabled,
				onClick: () => onChange(!on, true),
				className: cn("mt-1 inline-flex size-5 cursor-pointer items-center justify-center rounded-[3px] border", on ? "border-navy bg-navy" : "border-input bg-background hover:border-navy/50"),
				children: on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2.5 bg-primary-foreground" })
			});
		}
		case "select": {
			const opts = col.options ?? [];
			return opts.length <= 3 && opts.every((o) => o.label.length <= 14) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedChoice, {
				options: opts,
				value: asStr(value) || null,
				disabled,
				onChange: (v) => onChange(v, true),
				ariaLabel: aria
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectField, {
				options: opts,
				value: asStr(value) || null,
				onChange: (v) => onChange(v, true),
				ariaLabel: aria
			});
		}
		case "multi_select": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipGroup, {
			options: col.options ?? [],
			value: asArr(value),
			size: "compact",
			disabled,
			onChange: (v) => onChange(v, true),
			ariaLabel: aria
		});
		case "month": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthInput, {
			value: asStr(value),
			ariaLabel: aria,
			disabled,
			onChange: (v) => onChange(v, true),
			className: "h-9 text-sm"
		});
		case "short_text": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
			value: asStr(value),
			maxLength: col.maxLength ?? 80,
			ariaLabel: aria,
			disabled,
			onChange: (v) => onChange(v, false)
		});
	}
}
/** Renders the prompt's presentation with a local draft. Selections save on the spot; typed text is saved explicitly. */
function ResponsePanel({ prompt, existing, saving, onSave, autosaveChoices, priorRows }) {
	const [draft, setDraft] = (0, import_react.useState)(existing?.state === "answered" ? existing.value : null);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setDraft(existing?.state === "answered" ? existing.value : null);
		setDirty(false);
	}, [prompt.id, existing?.updatedAt]);
	const pres = prompt.presentation;
	const plainChoice = pres.kind === "single_choice" && !pres.allowOther && !pres.nuance;
	const change = (v, meta) => {
		setDraft(v);
		if (autosaveChoices && meta.commit) {
			onSave({
				state: "answered",
				value: v
			});
			setDirty(false);
		} else setDirty(true);
	};
	const declined = existing?.state === "not_sure" || existing?.state === "not_applicable_requested";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("space-y-4", declined && "opacity-60"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromptInput, {
			presentation: pres,
			value: draft,
			onChange: change,
			priorRows,
			disabled: saving
		}), !(autosaveChoices && plainChoice) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted-foreground",
				"aria-live": "polite",
				children: existing?.state === "answered" && !dirty ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5 text-teal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), " Response recorded"]
				}) : dirty ? "Unsaved text — save when ready" : autosaveChoices ? "Selections save automatically. Complete what you can — partial responses are fine." : "Complete what you can — partial responses are fine."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: dirty ? "default" : "outline",
				className: "h-9 px-4",
				disabled: !dirty || saving || draft === null,
				onClick: () => {
					onSave({
						state: "answered",
						value: draft
					});
					setDirty(false);
				},
				children: saving ? "Saving…" : existing?.state === "answered" ? "Update response" : "Save response"
			})]
		})]
	});
}
/** Provisional N/A reason categories — genuine inapplicability only (METHODOLOGY DECISION REQUIRED #1). */
var naReasons = [
	{
		value: "no-mandate",
		label: "The institution has no mandate for this activity"
	},
	{
		value: "no-structure",
		label: "The practice concerns a structure or function the institution does not have"
	},
	{
		value: "external-constraint",
		label: "A regulatory or legal constraint removes this from the institution's control"
	},
	{
		value: "other",
		label: "Another reason (explain briefly)"
	}
];
/** The distinct “Not sure” and “Does not apply” responses. Never conflated with “no” or zero. */
function ResponseControls({ prompt, existing, onSave, className }) {
	const [naOpen, setNaOpen] = (0, import_react.useState)(false);
	const [reason, setReason] = (0, import_react.useState)(null);
	const [detail, setDetail] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setNaOpen(false);
		setReason(null);
		setDetail("");
	}, [prompt.id]);
	const reasonLabel = naReasons.find((r) => r.value === reason)?.label ?? "";
	const naReady = !!reason && (reason !== "other" || detail.trim().length >= 12);
	const rationale = reason === "other" ? detail.trim() : detail.trim() ? `${reasonLabel} — ${detail.trim()}` : reasonLabel;
	if (!prompt.allowNotSure && !prompt.allowNotApplicable) return null;
	if (existing?.state === "not_sure") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-teal bg-teal-soft/60 px-5 py-3 text-sm", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "inline-flex items-center gap-2 font-medium text-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "size-4 text-teal" }), " Recorded as “Not sure / need to check”"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs text-muted-foreground",
			children: "Recorded separately — never treated as “no”. You can return and answer later."
		})]
	});
	if (existing?.state === "not_applicable_requested") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("rounded-lg border border-dashed border-amber bg-amber-soft/50 px-5 py-3 text-sm", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "inline-flex items-center gap-2 font-medium text-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "size-4 text-amber" }), " Marked as not applicable — awaiting assessor confirmation"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-xs leading-relaxed text-muted-foreground",
			children: [
				"Your reason: “",
				existing.notApplicableRationale,
				"”. Not-applicable requests are only accepted where the practice genuinely cannot apply to an institution like yours."
			]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("space-y-2", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [prompt.allowNotSure && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onSave({ state: "not_sure" }),
				className: "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-2.5 text-left text-sm font-medium text-muted-foreground transition-colors hover:border-teal/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "size-4 shrink-0 text-teal" }), " Not sure / need to check"]
			}), prompt.allowNotApplicable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-expanded": naOpen,
				onClick: () => setNaOpen((o) => !o),
				className: "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-2.5 text-left text-sm font-medium text-muted-foreground transition-colors hover:border-amber/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "size-4 shrink-0 text-amber" }), " Does not apply to our institution"]
			})]
		}), naOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-lg border border-amber/40 bg-amber-soft/40 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-foreground",
					children: "Why does this not apply?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs leading-relaxed text-muted-foreground",
					children: "“Not applicable” is reserved for practices that genuinely cannot apply to an institution like yours — not for things that are missing, unknown or not yet in place. An assessor reviews every request."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectField, {
						options: naReasons,
						value: reason,
						onChange: setReason,
						placeholder: "Choose the reason",
						ariaLabel: "Reason this does not apply"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
						value: detail,
						maxLength: 160,
						onChange: setDetail,
						placeholder: reason === "other" ? "Explain briefly (required)" : "Add a brief specific note (optional)",
						ariaLabel: "Brief note on why this does not apply"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						className: "h-9",
						onClick: () => setNaOpen(false),
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						className: "h-9",
						disabled: !naReady,
						onClick: () => {
							onSave({
								state: "not_applicable_requested",
								notApplicableRationale: rationale
							});
							setNaOpen(false);
						},
						children: "Request not applicable"
					})]
				})
			]
		})]
	});
}
//#endregion
export { ResponseControls as n, ResponsePanel as r, QuestionCard as t };
