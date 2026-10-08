import { m as createFileRoute, p as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.profile-DsUwkwPQ.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./_workspace.profile-D8sQHrkg.mjs");
var Route = createFileRoute("/_workspace/profile")({
	loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(queries.profileForm()), context.queryClient.ensureQueryData(queries.profile(context.assessmentId))]).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Institution Profile — AI Resilient University" },
		{
			name: "description",
			content: "A guided setup that helps the assessment understand your institution's type, mandate, scale, geography, research intensity and AI exposure."
		},
		{
			property: "og:title",
			content: "Institution Profile — AI Resilient University"
		},
		{
			property: "og:description",
			content: "Guided institutional context setup for the AI resilience assessment."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
