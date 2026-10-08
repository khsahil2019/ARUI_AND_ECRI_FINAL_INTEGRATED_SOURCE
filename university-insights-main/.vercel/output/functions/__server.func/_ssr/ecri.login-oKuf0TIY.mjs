import { j as redirect, m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as queries } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.login-oKuf0TIY.js
var $$splitComponentImporter = () => import("./ecri.login-Cyg9GmQF.mjs");
var Route = createFileRoute("/ecri/login")({
	ssr: false,
	validateSearch: (search) => typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {},
	beforeLoad: async ({ context, search }) => {
		const session = await context.queryClient.ensureQueryData(queries.session("ecri"));
		if (session && session.engine === "ecri") throw redirect({ to: search.redirect ?? (session.user.role === "assessor" ? "/assessor" : "/ecri/overview") });
	},
	head: () => ({ meta: [{ title: "ECRI Engine Sign In — Employability & Career Readiness Index" }, {
		name: "description",
		content: "Sign in to your institution's ECRI Employability & Career Readiness workspace."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
