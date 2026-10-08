import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.intelligence-YAjXxfZq.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./ecri.intelligence-B3uJTglH.mjs");
var Route = createFileRoute("/ecri/intelligence")({
	loader: async ({ context }) => {
		const assessmentId = context?.assessmentId;
		if (assessmentId) await Promise.all([context.queryClient.ensureQueryData(queries.results(assessmentId)).catch(() => void 0), context.queryClient.ensureQueryData(queries.status(assessmentId)).catch(() => void 0)]);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [{ title: "ECRI Career Intelligence — Employability & Career Readiness" }, {
		name: "description",
		content: "Indicative institutional position based on the current ECRI benchmark scope: dimension positions, required employability maturity, WIL coverage, and career outcomes."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
