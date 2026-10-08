import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.runs-3CSQzLZR.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./assessor._id.runs-DUc0WjYr.mjs");
var Route = createFileRoute("/assessor/$id/runs")({
	loader: ({ context, params }) => Promise.all([context.queryClient.ensureQueryData(queries.scoreRuns(params.id)), context.queryClient.ensureQueryData(queries.executionLog(params.id))]).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Score runs & execution log — ARUI Assessor" },
		{
			name: "description",
			content: "Request preliminary score runs and inspect the execution log for an institutional assessment."
		},
		{
			property: "og:title",
			content: "Score runs — ARUI Assessor"
		},
		{
			property: "og:description",
			content: "Preliminary score runs and execution log."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
