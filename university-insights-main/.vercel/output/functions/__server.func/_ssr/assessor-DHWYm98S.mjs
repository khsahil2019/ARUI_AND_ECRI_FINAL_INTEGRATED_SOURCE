import { f as Outlet, v as useParams } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { O as ListChecks, P as Inbox, R as FolderSearch, h as ScrollText, o as Table2, tt as ClipboardCheck, u as SlidersHorizontal } from "../_libs/lucide-react.mjs";
import { a as WorkspaceShell } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as Route } from "./assessor-DcqbW_5B.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor-DHWYm98S.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Assessor / admin area. Client-only, role-gated. The backend must enforce the
* same role check on every assessor endpoint; this gate only shapes the UI.
*/
function AssessorLayout() {
	const { session } = Route.useRouteContext();
	const id = useParams({ strict: false }).id;
	const nav = [{
		to: "/assessor",
		label: "Review queue",
		icon: Inbox,
		exact: true
	}, ...id ? [
		{
			to: "/assessor/$id",
			params: { id },
			label: "Assessment overview",
			icon: ClipboardCheck,
			exact: true
		},
		{
			to: "/assessor/$id/responses",
			params: { id },
			label: "Responses",
			icon: ListChecks
		},
		{
			to: "/assessor/$id/evidence",
			params: { id },
			label: "Evidence review",
			icon: FolderSearch
		},
		{
			to: "/assessor/$id/scoring",
			params: { id },
			label: "Metric scoring",
			icon: Table2
		},
		{
			to: "/assessor/$id/context",
			params: { id },
			label: "Context & required maturity",
			icon: SlidersHorizontal
		},
		{
			to: "/assessor/$id/runs",
			params: { id },
			label: "Score runs & log",
			icon: ScrollText
		}
	] : []];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceShell, {
		session,
		nav,
		navLabel: "Assessor",
		identity: {
			title: session.user.name,
			subtitle: "Assessor workspace · methodology internal"
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
//#endregion
export { AssessorLayout as component };
