import { j as redirect, m as createFileRoute, p as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { _ as queries } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace-C7fIrHvf.js
var $$splitComponentImporter = () => import("./_workspace-BmlnOGKs.mjs");
/**
* Respondent workspace. Client-only: the session and all assessment data come
* from the API boundary, which in mock mode lives in the browser.
*/
var Route = createFileRoute("/_workspace")({
	ssr: false,
	beforeLoad: async ({ context, location }) => {
		const session = await context.queryClient.ensureQueryData(queries.session());
		if (!session) throw redirect({
			to: "/login",
			search: { redirect: location.href }
		});
		if (session.user.role === "assessor") throw redirect({ to: "/assessor" });
		return {
			session,
			assessmentId: session.assessmentId || "active"
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
