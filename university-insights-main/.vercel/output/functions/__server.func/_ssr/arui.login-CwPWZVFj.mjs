import { j as redirect, m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as queries } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.login-CwPWZVFj.js
var $$splitComponentImporter = () => import("./arui.login-CjNmO_X0.mjs");
var Route = createFileRoute("/arui/login")({
	ssr: false,
	validateSearch: (search) => typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {},
	beforeLoad: async ({ context, search }) => {
		const session = await context.queryClient.ensureQueryData(queries.session("arui"));
		if (session && (session.engine === "arui" || !session.engine)) throw redirect({ to: search.redirect ?? "/arui/overview" });
	},
	head: () => ({ meta: [{ title: "ARUI Engine Sign In — AI Resilient University Index" }, {
		name: "description",
		content: "Sign in to your institution's AI Resilience assessment workspace."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
