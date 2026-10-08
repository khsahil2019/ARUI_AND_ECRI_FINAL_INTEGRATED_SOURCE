import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { B as FileText, Z as CloudUpload, ct as Check, k as Link2, s as StickyNote, v as Plus } from "../_libs/lucide-react.mjs";
import { T as useSubmitEvidence, _ as queries, n as PagePending, r as StatusBadge, t as PageContainer, y as useCreateEvidence } from "./workspace-shell-Cu3dYSuj.mjs";
import { a as SelectField, c as TextInput, n as Field, o as ShortText } from "./form-field-dhfrqQ5e.mjs";
import { t as Button } from "./button-PJVP9td7.mjs";
import { t as CoverageBar } from "./progress-J_BgIH2C.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel, r as PanelHeader } from "./panel-DSIrNeT6.mjs";
import { t as EvidenceCard } from "./evidence-card-B_o5MKN-.mjs";
import { t as Route } from "./ecri.evidence-Bv5CO4Ai.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.evidence-BmYZp84k.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var kinds = [
	{
		value: "document",
		label: "Upload document",
		icon: FileText,
		hint: "Employer agreements, WIL data, MoUs, accreditation files"
	},
	{
		value: "url",
		label: "Add link",
		icon: Link2,
		hint: "Industry portal, alumni placement tracking site"
	},
	{
		value: "note",
		label: "Add description",
		icon: StickyNote,
		hint: "Program co-design notes, advisory board meeting summaries"
	}
];
function EcriEvidencePage() {
	const assessmentId = Route.useRouteContext()?.assessmentId;
	const { data: view } = useQuery({
		...queries.evidence(assessmentId || ""),
		enabled: !!assessmentId
	});
	const create = useCreateEvidence(assessmentId || "");
	const submit = useSubmitEvidence(assessmentId || "");
	const [kind, setKind] = (0, import_react.useState)("document");
	const [title, setTitle] = (0, import_react.useState)("");
	const [url, setUrl] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [evidenceType, setEvidenceType] = (0, import_react.useState)(null);
	const [scope, setScope] = (0, import_react.useState)("Institution-wide");
	const [periodStart, setPeriodStart] = (0, import_react.useState)("");
	const [periodEnd, setPeriodEnd] = (0, import_react.useState)("");
	const [file, setFile] = (0, import_react.useState)(null);
	const [requestIds, setRequestIds] = (0, import_react.useState)([]);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const fileInput = (0, import_react.useRef)(null);
	if (!view) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {});
	const submitted = view.items.filter((i) => i.status !== "draft").length;
	const coverage = Math.min(1, submitted / view.coreTarget.min);
	const outstanding = view.requests.filter((r) => r.fulfilledByIds.length === 0);
	const proposed = [...new Set(view.requests.filter((r) => requestIds.includes(r.id)).map((r) => r.domainName))];
	const reset = () => {
		setTitle("");
		setUrl("");
		setDescription("");
		setEvidenceType(null);
		setPeriodStart("");
		setPeriodEnd("");
		setFile(null);
		setRequestIds([]);
	};
	const add = async () => {
		if (!title.trim() || !evidenceType) return;
		const item = await create.mutateAsync({
			title: title.trim(),
			kind,
			evidenceType,
			...file ? {
				fileName: file.name,
				fileSize: file.size
			} : {},
			...kind === "url" && url ? { url } : {},
			...periodStart ? { periodStart } : {},
			...periodEnd ? { periodEnd } : {},
			description: description.trim() || (kind === "url" ? url : "Description to follow."),
			scope: scope ?? "Institution-wide",
			proposedSupports: proposed,
			fulfilsRequestIds: requestIds
		});
		setSelected(item.id);
		reset();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "wide",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "ECRI Evidence & WIL Vault",
			title: "Employer Partnerships & Career Evidence",
			lede: "Upload Industry Advisory Board minutes, verified WIL internship logs, co-designed syllabi, and verified graduate career outcome audits.",
			meta: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-56",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-1.5 flex items-baseline justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Core items submitted"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-medium text-foreground",
							children: [
								submitted,
								" of ",
								view.coreTarget.min,
								"–",
								view.coreTarget.max
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverageBar, {
						value: coverage,
						tone: "teal"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1.5 text-[11px] text-muted-foreground",
						children: "Accreditation audit target"
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "mb-8 border-emerald-100 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
						eyebrow: "What the assessment is asking for",
						title: `${outstanding.length} of ${view.requests.length} requests still open`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y divide-border",
						children: view.requests.map((r) => {
							const done = r.fulfilledByIds.length > 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-start gap-4 px-6 py-3.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border", done ? "border-emerald-600 bg-emerald-600 text-white" : "border-border"),
										children: done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
											className: "size-3",
											strokeWidth: 3
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-sm font-medium text-foreground",
											children: [
												r.label,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-normal text-muted-foreground",
													children: ["· ", r.quantity]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-xs text-muted-foreground",
											children: [
												r.domainCode,
												" · ",
												r.requirement
											]
										})]
									}),
									!done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setRequestIds((s) => s.includes(r.id) ? s : [...s, r.id]),
										className: "cursor-pointer text-xs font-medium text-emerald-700 underline-offset-4 hover:underline",
										children: "Provide"
									})
								]
							}, r.id);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-sans text-[15px] font-semibold tracking-normal text-foreground",
							children: "Evidence items"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground",
							children: [view.items.length, " items"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: "teal",
								dot: true,
								children: "Supporting assessment"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: "blue",
								dot: true,
								children: "Submitted"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: "neutral",
								dot: true,
								children: "Draft"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [view.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EvidenceCard, {
						item,
						selected: selected === item.id,
						onSelect: setSelected,
						actions: item.status === "draft" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "h-8",
							disabled: submit.isPending,
							onClick: (e) => {
								e.stopPropagation();
								submit.mutate(item.id);
							},
							children: "Submit for review"
						})
					}, item.id)), view.items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-dashed border-emerald-200 px-6 py-10 text-center text-sm text-muted-foreground",
						children: "No evidence yet. Start with what already exists — an Employer MoU, Advisory Board minutes, or internship completion audit."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					tone: "muted",
					className: "mt-8 px-6 py-5 border-emerald-100",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow text-emerald-800",
						children: "How evidence is used"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid gap-5 text-[13.5px] leading-relaxed text-muted-foreground md:grid-cols-3",
						children: view.guidance.map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: g }, i))
					})]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "xl:sticky xl:top-24 xl:self-start",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "border-emerald-200 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
						eyebrow: "ECRI Verification",
						title: "New WIL evidence item"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-6 px-6 py-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-2",
								children: kinds.map((k) => {
									const active = kind === k.value;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setKind(k.value),
										className: cn("flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-left transition-colors", active ? "border-emerald-700 bg-emerald-50" : "border-border hover:border-emerald-600/40"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(k.icon, { className: cn("size-4", active ? "text-emerald-700" : "text-muted-foreground") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-sm font-medium text-foreground",
												children: k.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-xs text-muted-foreground",
												children: k.hint
											})]
										})]
									}, k.value);
								})
							}),
							kind === "document" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: fileInput,
								type: "file",
								className: "sr-only",
								accept: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv",
								onChange: (e) => {
									const f = e.target.files?.[0] ?? null;
									setFile(f);
									if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, ""));
								}
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => fileInput.current?.click(),
								className: "flex w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-emerald-300 bg-emerald-50/30 px-4 py-8 text-center transition-colors hover:border-emerald-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, { className: "size-5 text-emerald-600" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm font-medium text-foreground",
										children: file ? file.name : "Choose a file"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5 text-xs text-muted-foreground",
										children: file ? `${Math.round(file.size / 1e3)} KB · file details are recorded; upload is completed by the production service` : "Up to 25 MB"
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Title",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									value: title,
									onChange: (e) => setTitle(e.target.value),
									placeholder: "e.g. Industry Advisory Board Review 2026"
								})
							}),
							kind === "url" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Link",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									value: url,
									onChange: (e) => setUrl(e.target.value),
									placeholder: "https://",
									inputMode: "url"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Evidence type",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectField, {
									options: view.evidenceTypes,
									value: evidenceType,
									onChange: setEvidenceType,
									placeholder: "Select a type"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Period from",
									optional: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
										type: "month",
										value: periodStart,
										onChange: (e) => setPeriodStart(e.target.value)
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "To",
									optional: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
										type: "month",
										value: periodEnd,
										onChange: (e) => setPeriodEnd(e.target.value)
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Short description",
								optional: true,
								hint: "What it is, who approved it, and what it shows — one or two lines.",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortText, {
									value: description,
									onChange: setDescription,
									maxLength: 240,
									lines: 2,
									placeholder: "e.g. Industry Advisory Board approval of 2026 data science curriculum",
									ariaLabel: "Short description"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Evidence scope",
								hint: "Where in the institution this evidence applies.",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectField, {
									options: view.scopes,
									value: scope,
									onChange: setScope
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-md border border-emerald-200 bg-card px-4 py-3.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "eyebrow text-emerald-800",
										children: "Responds to"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2.5 space-y-1.5",
										children: view.requests.map((r) => {
											const on = requestIds.includes(r.id);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												role: "checkbox",
												"aria-checked": on,
												onClick: () => setRequestIds((s) => on ? s.filter((x) => x !== r.id) : [...s, r.id]),
												className: cn("flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-emerald-50", on && "bg-emerald-50"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: cn("mt-[3px] flex size-3.5 shrink-0 items-center justify-center rounded-[2px] border", on ? "border-emerald-700 bg-emerald-700" : "border-input"),
													children: on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
														className: "size-2.5 text-white",
														strokeWidth: 3
													})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-foreground",
													children: [
														r.label,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-muted-foreground",
															children: ["· ", r.domainCode]
														})
													]
												})]
											}, r.id);
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-[11.5px] leading-relaxed text-muted-foreground",
										children: "Indicative. The assessment confirms linkage as it reviews your responses; one item may end up supporting several areas."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								className: "h-11 w-full text-[15px] bg-emerald-600 text-white hover:bg-emerald-700",
								onClick: add,
								disabled: !title.trim() || !evidenceType || create.isPending,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}),
									" ",
									create.isPending ? "Adding…" : "Add to ECRI evidence"
								]
							})
						]
					})]
				})
			})]
		})]
	});
}
//#endregion
export { EcriEvidencePage as component };
