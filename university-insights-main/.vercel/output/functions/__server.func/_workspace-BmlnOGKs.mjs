import { f as Outlet } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "./_libs/tanstack__react-query.mjs";
import { E as workspaceNav, _ as queries, a as WorkspaceShell } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
import { t as Route } from "./_workspace-C7fIrHvf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace-BmlnOGKs.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Respondent workspace. Client-only: the session and all assessment data come
* from the API boundary, which in mock mode lives in the browser.
*/
function WorkspaceLayout() {
	const { session, assessmentId } = Route.useRouteContext();
	const status = useQuery(queries.status(assessmentId));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceShell, {
		session,
		nav: workspaceNav,
		navLabel: "Workspace",
		status: status.data ?? null,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
//#endregion
export { WorkspaceLayout as component };
