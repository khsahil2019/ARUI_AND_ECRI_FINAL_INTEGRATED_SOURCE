import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.scoring-Bt0bd0c5.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./assessor._id.scoring-V8Rh96tl.mjs");
var Route = createFileRoute("/assessor/$id/scoring")({
	loader: ({ context, params }) => context.queryClient.ensureQueryData(queries.metricScoring(params.id)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Metric scoring — ARUI Assessor" },
		{
			name: "description",
			content: "Record maturity, implementation depth and outcome per metric, with N/A decisions, rationale and flags."
		},
		{
			property: "og:title",
			content: "Metric scoring — ARUI Assessor"
		},
		{
			property: "og:description",
			content: "Assessor M/I/O metric scoring."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
