import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.context-CZr_zmpX.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./assessor._id.context-BEXDKq6T.mjs");
var Route = createFileRoute("/assessor/$id/context")({
	loader: ({ context, params }) => context.queryClient.ensureQueryData(queries.context(params.id)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Context calibration — ARUI Assessor" },
		{
			name: "description",
			content: "Required maturity per domain derived from institutional context, current maturity and diagnostic transformation distance."
		},
		{
			property: "og:title",
			content: "Context calibration — ARUI Assessor"
		},
		{
			property: "og:description",
			content: "Required maturity and transformation distance."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
