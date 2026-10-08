import { P as notFound, m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, h as inScopeDomains, n as PagePending, u as ecriDimensionNames } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.assessment._domain-7i-Kw-l-.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./ecri.assessment._domain-dqQ685VM.mjs");
function isDomain(v) {
	return v in ecriDimensionNames;
}
var Route = createFileRoute("/ecri/assessment/$domain")({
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
		const name = isDomain(params.domain) ? ecriDimensionNames[params.domain] : "Assessment";
		return { meta: [{ title: `${params.domain} · ${name} — ECRI Assessment` }, {
			name: "description",
			content: `Assessment questions for ${name}.`
		}] };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
