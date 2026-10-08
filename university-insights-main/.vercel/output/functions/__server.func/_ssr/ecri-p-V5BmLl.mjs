import { f as Outlet, l as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as queries, a as WorkspaceShell, d as ecriNav } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as Route } from "./ecri-BaP-GfGe.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri-p-V5BmLl.js
var import_jsx_runtime = require_jsx_runtime();
function EcriLayout() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const ctx = Route.useRouteContext();
	const session = ctx?.session;
	const assessmentId = ctx?.assessmentId;
	const isPublic = pathname === "/ecri" || pathname === "/ecri/" || pathname.startsWith("/ecri/login") || pathname.startsWith("/ecri/sample") || !session;
	const status = useQuery({
		...queries.status(assessmentId || ""),
		enabled: !isPublic && !!assessmentId
	});
	if (isPublic) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceShell, {
		session,
		nav: ecriNav,
		navLabel: "ECRI Benchmark",
		engine: "ecri",
		status: status.data ?? null,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
//#endregion
export { EcriLayout as component };
