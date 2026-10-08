import { j as redirect, m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as queries } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor-DcqbW_5B.js
var $$splitComponentImporter = () => import("./assessor-DHWYm98S.mjs");
/**
* Assessor / admin area. Client-only, role-gated. The backend must enforce the
* same role check on every assessor endpoint; this gate only shapes the UI.
*/
var Route = createFileRoute("/assessor")({
	ssr: false,
	beforeLoad: async ({ context, location }) => {
		const session = await context.queryClient.ensureQueryData(queries.session());
		if (!session) throw redirect({
			to: "/login",
			search: { redirect: location.href }
		});
		if (session.user.role !== "assessor") throw redirect({ to: "/overview" });
		return { session };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
