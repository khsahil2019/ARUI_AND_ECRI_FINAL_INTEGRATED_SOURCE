import { j as redirect, m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as queries } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-jFlo43tg.js
var $$splitComponentImporter = () => import("./login-BtN4ePcs.mjs");
var Route = createFileRoute("/login")({
	ssr: false,
	validateSearch: (search) => ({
		...typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {},
		...typeof search["engine"] === "string" ? { engine: search["engine"] } : {}
	}),
	beforeLoad: async ({ context, search }) => {
		const session = await context.queryClient.ensureQueryData(queries.session());
		if (session) {
			const target = search.redirect ?? (session.user.role === "assessor" ? "/assessor" : "/overview");
			throw redirect({
				to: target,
				search: search.engine ? { engine: search.engine } : {}
			});
		}
		if (search.engine === "ecri") throw redirect({
			to: "/ecri/login",
			search: search.redirect ? { redirect: search.redirect } : {}
		});
		if (search.engine === "arui") throw redirect({
			to: "/arui/login",
			search: search.redirect ? { redirect: search.redirect } : {}
		});
	},
	head: () => ({ meta: [{ title: "Sign in — AI Resilient University" }, {
		name: "description",
		content: "Sign in to your institution's AI Resilience assessment workspace."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
