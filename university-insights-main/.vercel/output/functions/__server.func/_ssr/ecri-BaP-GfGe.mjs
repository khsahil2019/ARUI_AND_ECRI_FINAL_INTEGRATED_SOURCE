import { j as redirect, m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as queries } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri-BaP-GfGe.js
var $$splitComponentImporter = () => import("./ecri-p-V5BmLl.mjs");
var Route = createFileRoute("/ecri")({
	ssr: false,
	beforeLoad: async ({ context, location }) => {
		if (location.pathname === "/ecri" || location.pathname === "/ecri/" || location.pathname.startsWith("/ecri/login") || location.pathname.startsWith("/ecri/sample")) return {};
		const session = await context.queryClient.ensureQueryData(queries.session("ecri"));
		if (!session || session.engine && session.engine !== "ecri") throw redirect({
			to: "/ecri/login",
			search: { redirect: location.href }
		});
		if (session.user.role === "assessor") throw redirect({ to: "/assessor" });
		return {
			session,
			assessmentId: session.assessmentId
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
