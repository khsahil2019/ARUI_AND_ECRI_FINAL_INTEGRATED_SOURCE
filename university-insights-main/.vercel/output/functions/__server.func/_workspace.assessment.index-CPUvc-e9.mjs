import { m as createFileRoute, p as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.assessment.index-CPUvc-e9.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./_workspace.assessment.index-BEXb6LmO.mjs");
var Route = createFileRoute("/_workspace/assessment/")({
	loader: ({ context }) => context.queryClient.ensureQueryData(queries.status(context.assessmentId)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Assessment — AI Resilient University" },
		{
			name: "description",
			content: "Work through the assessed domains — strategy, governance and human capability — in any order, at your own pace."
		},
		{
			property: "og:title",
			content: "Assessment — AI Resilient University"
		},
		{
			property: "og:description",
			content: "The assessed domains of the institutional AI resilience assessment."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
