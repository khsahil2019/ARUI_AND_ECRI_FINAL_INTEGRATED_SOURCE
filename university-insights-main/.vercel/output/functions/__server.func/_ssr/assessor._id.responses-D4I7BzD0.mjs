import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.responses-D4I7BzD0.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./assessor._id.responses-Ce216Iea.mjs");
var Route = createFileRoute("/assessor/$id/responses")({
	loader: ({ context, params }) => context.queryClient.ensureQueryData(queries.responseReview(params.id)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: () => ({ meta: [
		{ title: "Response review — ARUI Assessor" },
		{
			name: "description",
			content: "Read institutional responses by domain and theme, with the metrics each response informs."
		},
		{
			property: "og:title",
			content: "Response review — ARUI Assessor"
		},
		{
			property: "og:description",
			content: "Assessor response review."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
