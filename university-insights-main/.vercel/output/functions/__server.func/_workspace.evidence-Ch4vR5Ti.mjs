import { m as createFileRoute, p as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.evidence-Ch4vR5Ti.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./_workspace.evidence-BepHbCzg.mjs");
var Route = createFileRoute("/_workspace/evidence")({
	loader: ({ context }) => context.queryClient.ensureQueryData(queries.evidence(context.assessmentId)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Evidence Workspace — AI Resilient University" },
		{
			name: "description",
			content: "Upload documents, add links and short descriptions. One evidence item can support several areas of the institutional assessment."
		},
		{
			property: "og:title",
			content: "Evidence Workspace — AI Resilient University"
		},
		{
			property: "og:description",
			content: "Institutional assessment evidence workspace."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
