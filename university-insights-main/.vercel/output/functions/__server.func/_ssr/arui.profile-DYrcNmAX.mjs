import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.profile-DYrcNmAX.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./arui.profile-B4ZeT6bA.mjs");
var Route = createFileRoute("/arui/profile")({
	loader: async ({ context }) => {
		const assessmentId = context?.assessmentId;
		if (assessmentId) await Promise.all([context.queryClient.ensureQueryData(queries.profileForm()).catch(() => void 0), context.queryClient.ensureQueryData(queries.profile(assessmentId)).catch(() => void 0)]);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [{ title: "ARUI Context Profile — AI Resilient University" }, {
		name: "description",
		content: "A guided 25-field setup that helps the ARUI assessment understand your institution's type, mandate, scale, geography, research intensity and AI exposure."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
