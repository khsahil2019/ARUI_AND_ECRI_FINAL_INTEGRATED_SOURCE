import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.evidence-Bv5CO4Ai.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./ecri.evidence-BmYZp84k.mjs");
var Route = createFileRoute("/ecri/evidence")({
	loader: async ({ context }) => {
		const assessmentId = context?.assessmentId;
		if (assessmentId) await context.queryClient.ensureQueryData(queries.evidence(assessmentId)).catch(() => void 0);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [{ title: "ECRI Evidence & WIL Vault — Employability & Career Readiness" }, {
		name: "description",
		content: "Upload WIL agreements, employer co-design meeting minutes, and graduate career outcome audits."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
