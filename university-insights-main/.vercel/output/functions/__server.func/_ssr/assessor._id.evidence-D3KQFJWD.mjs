import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as queries, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel } from "./panel-DSIrNeT6.mjs";
import { t as Chip } from "./insight-card-qJj05vHO.mjs";
import { t as EvidenceCard } from "./evidence-card-B_o5MKN-.mjs";
import { t as Route } from "./assessor._id.evidence-CFmoZcuA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.evidence-D3KQFJWD.js
var import_jsx_runtime = require_jsx_runtime();
var levelLabel = {
	E0: "E0 · Claim",
	E1: "E1 · Institutional artifact",
	E2: "E2 · Operational evidence",
	E3: "E3 · Outcome evidence",
	E4: "E4 · Independent corroboration"
};
function EvidenceReview() {
	const { id } = Route.useParams();
	const { data: items } = useSuspenseQuery(queries.evidenceReview(id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "wide",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Evidence review",
			title: "Submitted evidence",
			lede: "Evidence level and authenticity are recorded per item and feed confidence reporting. Evidence never multiplies or discounts capability scores."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-8 space-y-4",
			children: [items.map(({ evidence, evidenceLevel, authenticityCheck, assessorFinding, linkedMetricIds }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "p-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EvidenceCard, {
					item: evidence,
					className: "rounded-b-none border-0 border-b shadow-none"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-5 px-5 py-4 md:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "eyebrow",
							children: "Evidence level"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1.5 text-sm text-foreground",
							children: evidenceLevel ? levelLabel[evidenceLevel] : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Not yet assigned"
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "eyebrow",
							children: "Authenticity check"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: authenticityCheck === "passed" ? "teal" : authenticityCheck === "failed" ? "rose" : "neutral",
								dot: true,
								children: authenticityCheck
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "eyebrow",
							children: "Linked metrics"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1.5 flex flex-wrap gap-1.5",
							children: [linkedMetricIds.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								tone: "navy",
								children: m
							}, m)), linkedMetricIds.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "Construct-specific mapping pending"
							})]
						})] }),
						assessorFinding && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[13px] leading-relaxed text-muted-foreground md:col-span-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-foreground",
									children: "Assessor finding."
								}),
								" ",
								assessorFinding
							]
						})
					]
				})]
			}, evidence.id)), items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-lg border border-dashed border-input px-6 py-10 text-center text-sm text-muted-foreground",
				children: "No evidence submitted yet."
			})]
		})]
	});
}
//#endregion
export { EvidenceReview as component };
