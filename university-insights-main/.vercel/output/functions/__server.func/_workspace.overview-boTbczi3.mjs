import { m as createFileRoute, p as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.overview-boTbczi3.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./_workspace.overview-BnPhZYn3.mjs");
var Route = createFileRoute("/_workspace/overview")({
	loader: async ({ context }) => {
		const assessmentId = context?.assessmentId;
		if (assessmentId) await context.queryClient.ensureQueryData(queries.status(assessmentId)).catch(() => void 0);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Overview — AI Resilient University" },
		{
			name: "description",
			content: "Your institution's assessment workspace: progress across profile, orientation, pulse, assessment, evidence and preliminary results."
		},
		{
			property: "og:title",
			content: "Assessment Overview — AI Resilient University"
		},
		{
			property: "og:description",
			content: "Progress across the institutional AI resilience assessment."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
