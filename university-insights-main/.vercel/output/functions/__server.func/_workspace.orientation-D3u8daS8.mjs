import { m as createFileRoute, p as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.orientation-D3u8daS8.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./_workspace.orientation-CFfY9GQk.mjs");
var Route = createFileRoute("/_workspace/orientation")({
	loader: ({ context }) => context.queryClient.ensureQueryData(queries.status(context.assessmentId)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "How the assessment works — AI Resilient University" },
		{
			name: "description",
			content: "What to expect from the institutional assessment: the stages, how questions adapt to your context, how evidence works and how results are presented."
		},
		{
			property: "og:title",
			content: "Assessment orientation — AI Resilient University"
		},
		{
			property: "og:description",
			content: "What to expect from the institutional AI resilience assessment."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
