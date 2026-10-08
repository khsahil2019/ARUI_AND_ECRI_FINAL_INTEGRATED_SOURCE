import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.profile-Dum2owar.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./ecri.profile-DmCLTYSm.mjs");
var Route = createFileRoute("/ecri/profile")({
	loader: async ({ context }) => {
		const assessmentId = context?.assessmentId;
		if (assessmentId) await Promise.all([context.queryClient.ensureQueryData(queries.profileForm()).catch(() => void 0), context.queryClient.ensureQueryData(queries.profile(assessmentId)).catch(() => void 0)]);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [{ title: "ECRI Institutional & WIL Profile — Employability & Career Readiness" }, {
		name: "description",
		content: "Institutional baseline setup to calibrate employer co-design, WIL internship scale, and graduate outcome tracking."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
