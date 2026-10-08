import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.pulse-CoymN7V0.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./arui.pulse-BixiWCcm.mjs");
var Route = createFileRoute("/arui/pulse")({
	loader: async ({ context }) => {
		const assessmentId = context?.assessmentId;
		if (assessmentId) await context.queryClient.ensureQueryData(queries.screening(assessmentId)).catch(() => void 0);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [{ title: "ARUI Institutional Pulse — Signals & Sentiment" }, {
		name: "description",
		content: "A short set of strategic signals that give the ARUI assessment an early read of how AI is positioned, governed and practised across the institution."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
