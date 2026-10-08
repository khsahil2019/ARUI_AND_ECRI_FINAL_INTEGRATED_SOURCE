import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.pulse-mmQCQ6gI.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./ecri.pulse-C71Wo55v.mjs");
var Route = createFileRoute("/ecri/pulse")({
	loader: async ({ context }) => {
		const assessmentId = context?.assessmentId;
		if (assessmentId) await context.queryClient.ensureQueryData(queries.screening(assessmentId)).catch(() => void 0);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [{ title: "ECRI Career Pulse — Placement & Employability Signals" }, {
		name: "description",
		content: "Strategic signals that give the ECRI assessment an early read of employer engagement, WIL penetration, and graduate readiness."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
