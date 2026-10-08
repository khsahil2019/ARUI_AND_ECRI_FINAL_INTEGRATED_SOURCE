import { m as createFileRoute, p as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.intelligence-B9aLQTOE.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./_workspace.intelligence-BA_nXSa2.mjs");
var Route = createFileRoute("/_workspace/intelligence")({
	loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(queries.results(context.assessmentId)), context.queryClient.ensureQueryData(queries.status(context.assessmentId))]).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Preliminary ARUI Assessment — AI Resilient University" },
		{
			name: "description",
			content: "Indicative institutional position based on the current assessment scope: domain positions, required maturity, transformation distance, confidence, strengths, vulnerabilities and contradiction signals."
		},
		{
			property: "og:title",
			content: "Preliminary ARUI Assessment — AI Resilient University"
		},
		{
			property: "og:description",
			content: "Indicative institutional position based on the current assessment scope."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
