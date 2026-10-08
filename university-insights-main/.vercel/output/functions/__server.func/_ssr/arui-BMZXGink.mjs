import { j as redirect, m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as queries } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui-BMZXGink.js
var $$splitComponentImporter = () => import("./arui-shPCI1_M.mjs");
var Route = createFileRoute("/arui")({
	ssr: false,
	beforeLoad: async ({ context, location }) => {
		if (location.pathname === "/arui" || location.pathname === "/arui/" || location.pathname.startsWith("/arui/login") || location.pathname.startsWith("/arui/sample")) return {};
		const session = await context.queryClient.ensureQueryData(queries.session("arui"));
		if (!session || session.engine && session.engine !== "arui") throw redirect({
			to: "/arui/login",
			search: { redirect: location.href }
		});
		return {
			session,
			assessmentId: session.assessmentId
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
