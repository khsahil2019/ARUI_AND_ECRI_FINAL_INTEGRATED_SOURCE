import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.evidence-CFmoZcuA.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./assessor._id.evidence-D3KQFJWD.mjs");
var Route = createFileRoute("/assessor/$id/evidence")({
	loader: ({ context, params }) => context.queryClient.ensureQueryData(queries.evidenceReview(params.id)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Evidence review — ARUI Assessor" },
		{
			name: "description",
			content: "Review submitted evidence, record evidence level (E0–E4), authenticity checks and metric linkage."
		},
		{
			property: "og:title",
			content: "Evidence review — ARUI Assessor"
		},
		{
			property: "og:description",
			content: "Assessor evidence review."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
