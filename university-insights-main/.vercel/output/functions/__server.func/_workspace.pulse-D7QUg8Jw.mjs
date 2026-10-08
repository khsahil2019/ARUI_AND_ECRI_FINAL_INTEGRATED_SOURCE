import { m as createFileRoute, p as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.pulse-D7QUg8Jw.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./_workspace.pulse-z8T2B1f4.mjs");
var Route = createFileRoute("/_workspace/pulse")({
	loader: ({ context }) => context.queryClient.ensureQueryData(queries.screening(context.assessmentId)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Institutional Pulse — AI Resilient University" },
		{
			name: "description",
			content: "A short set of strategic signals that give the assessment an early read of how AI is positioned, governed and practised across the institution."
		},
		{
			property: "og:title",
			content: "Institutional Pulse — AI Resilient University"
		},
		{
			property: "og:description",
			content: "A short strategic diagnostic of institutional signals."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
