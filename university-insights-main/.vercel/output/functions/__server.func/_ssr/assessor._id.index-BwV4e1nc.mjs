import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.index-BwV4e1nc.js
var $$splitComponentImporter = () => import("./assessor._id.index-Bt5Yoj1X.mjs");
var Route = createFileRoute("/assessor/$id/")({
	head: () => ({ meta: [
		{ title: "Assessment overview — ARUI Assessor" },
		{
			name: "description",
			content: "Profile summary, applicability decisions and review counts for an institutional assessment."
		},
		{
			property: "og:title",
			content: "Assessment overview — ARUI Assessor"
		},
		{
			property: "og:description",
			content: "Assessor overview of an institutional assessment."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
