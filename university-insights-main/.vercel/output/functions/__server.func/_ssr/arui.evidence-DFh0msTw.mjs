import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.evidence-DFh0msTw.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./arui.evidence-Cgctz8va.mjs");
var Route = createFileRoute("/arui/evidence")({
	loader: async ({ context }) => {
		const assessmentId = context?.assessmentId;
		if (assessmentId) await context.queryClient.ensureQueryData(queries.evidence(assessmentId)).catch(() => void 0);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [{ title: "ARUI Evidence Vault — AI Resilient University" }, {
		name: "description",
		content: "Upload documents, add links and short descriptions. One evidence item can support several areas of the institutional assessment."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
