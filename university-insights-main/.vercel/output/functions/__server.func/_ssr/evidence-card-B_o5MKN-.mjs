import { t as cn } from "./utils-C_uf36nf.mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as FileText, k as Link2, s as StickyNote } from "../_libs/lucide-react.mjs";
import { r as StatusBadge } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as Chip } from "./insight-card-qJj05vHO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/evidence-card-B_o5MKN-.js
var import_jsx_runtime = require_jsx_runtime();
var kindIcon = {
	document: FileText,
	url: Link2,
	note: StickyNote
};
var kindLabel = {
	document: "Document",
	url: "Link",
	note: "Description"
};
var evidenceStatusTone = {
	draft: {
		tone: "neutral",
		label: "Draft"
	},
	submitted: {
		tone: "blue",
		label: "Submitted"
	},
	under_review: {
		tone: "amber",
		label: "Under review"
	},
	accepted: {
		tone: "teal",
		label: "Supporting assessment"
	},
	verified: {
		tone: "teal",
		label: "Verified & Audited"
	},
	reviewed: {
		tone: "teal",
		label: "Reviewed"
	},
	approved: {
		tone: "teal",
		label: "Approved"
	},
	returned: {
		tone: "rose",
		label: "Returned"
	}
};
function formatPeriod(item) {
	if (item.periodStart && item.periodEnd) return `${item.periodStart} – ${item.periodEnd}`;
	return item.periodStart ?? item.periodEnd ?? null;
}
function formatSize(bytes) {
	if (!bytes) return null;
	if (bytes > 1e6) return `${(bytes / 1e6).toFixed(1)} MB`;
	return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
}
function EvidenceCard({ item, selected, onSelect, actions, className }) {
	const Icon = kindIcon[item.kind] || FileText;
	const st = evidenceStatusTone[(item.status || "draft").toLowerCase()] || {
		tone: "teal",
		label: item.status ? item.status.replace(/_/g, " ") : "Submitted"
	};
	const period = formatPeriod(item);
	const supports = item.confirmedSupports?.length ? item.confirmedSupports : item.proposedSupports || [];
	const confirmed = (item.confirmedSupports?.length ?? 0) > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		role: onSelect ? "button" : void 0,
		tabIndex: onSelect ? 0 : void 0,
		onClick: () => onSelect?.(item.id),
		onKeyDown: (e) => {
			if (onSelect && (e.key === "Enter" || e.key === " ")) {
				e.preventDefault();
				onSelect(item.id);
			}
		},
		className: cn("rounded-lg border bg-card px-5 py-4 shadow-card transition-colors", onSelect && "cursor-pointer hover:border-navy/40", selected ? "border-navy" : "border-border", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-ivory-deep/70 text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-sans text-[15px] font-semibold tracking-normal text-foreground",
							children: item.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							tone: st.tone,
							dot: true,
							children: st.label
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: [
							kindLabel[item.kind],
							item.fileName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								" ",
								"· ",
								item.fileName,
								formatSize(item.fileSize) ? ` (${formatSize(item.fileSize)})` : ""
							] }),
							" · ",
							item.scope,
							period && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", period] }),
							item.demo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 uppercase tracking-[0.1em] text-[10.5px] text-muted-foreground",
								children: "Demo item"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-[13.5px] leading-relaxed text-muted-foreground",
						children: item.description
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mr-1 text-[11px] uppercase tracking-[0.1em] text-muted-foreground",
								children: confirmed ? "Supports" : "May support"
							}),
							supports.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								tone: confirmed ? "teal" : "navy",
								children: s
							}, s)),
							supports.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "Mapping to be confirmed"
							})
						]
					}),
					actions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap items-center gap-2",
						children: actions
					})
				]
			})]
		})
	});
}
//#endregion
export { EvidenceCard as t };
