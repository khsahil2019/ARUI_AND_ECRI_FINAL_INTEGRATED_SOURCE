import { P as notFound, m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, h as inScopeDomains, l as domainNames, n as PagePending } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.assessment._domain-BKNodcyY.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./arui.assessment._domain-CfXHKIvN.mjs");
function isDomain(v) {
	return v in domainNames;
}
var Route = createFileRoute("/arui/assessment/$domain")({
	validateSearch: (search) => typeof search["p"] === "string" ? { p: search["p"] } : {},
	beforeLoad: ({ params }) => {
		if (!isDomain(params.domain) || !inScopeDomains.includes(params.domain)) throw notFound();
		return { domain: params.domain };
	},
	loaderDeps: ({ search }) => ({ p: search.p }),
	loader: async ({ context, deps }) => {
		const assessmentId = context?.assessmentId;
		const domain = context?.domain;
		if (assessmentId && domain) await context.queryClient.ensureQueryData(deps.p ? queries.promptById(assessmentId, domain, deps.p) : queries.nextPrompt(assessmentId, domain, null)).catch(() => void 0);
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: ({ params }) => {
		const name = isDomain(params.domain) ? domainNames[params.domain] : "Assessment";
		return { meta: [{ title: `${params.domain} · ${name} — ARUI Assessment` }, {
			name: "description",
			content: `Assessment questions for ${name}.`
		}] };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
