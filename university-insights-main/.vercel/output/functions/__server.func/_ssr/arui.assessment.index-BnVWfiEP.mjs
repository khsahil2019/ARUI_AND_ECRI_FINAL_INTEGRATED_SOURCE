import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.assessment.index-BnVWfiEP.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./arui.assessment.index-B5aC3jX4.mjs");
var Route = createFileRoute("/arui/assessment/")({
	loader: async ({ context }) => {
		const assessmentId = context?.assessmentId;
		if (assessmentId) await context.queryClient.ensureQueryData(queries.status(assessmentId)).catch(() => void 0);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [{ title: "ARUI Assessment — 11 Domains of AI Resilience" }, {
		name: "description",
		content: "Work through the 11 assessed domains of institutional AI resilience."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
