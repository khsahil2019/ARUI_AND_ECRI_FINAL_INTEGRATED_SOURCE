import { P as notFound, m as createFileRoute, p as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { _ as queries, h as inScopeDomains, l as domainNames, n as PagePending } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.assessment._domain-8Eyw2eW-.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./_workspace.assessment._domain-B-6PHfMS.mjs");
function isDomain(v) {
	return v in domainNames;
}
var Route = createFileRoute("/_workspace/assessment/$domain")({
	validateSearch: (search) => ({
		...typeof search["p"] === "string" ? { p: search["p"] } : {},
		...typeof search["engine"] === "string" ? { engine: search["engine"] } : {}
	}),
	beforeLoad: ({ params }) => {
		if (!isDomain(params.domain) || !inScopeDomains.includes(params.domain)) throw notFound();
		return { domain: params.domain };
	},
	loaderDeps: ({ search }) => ({ p: search.p }),
	loader: ({ context, deps }) => context.queryClient.ensureQueryData(deps.p ? queries.promptById(context.assessmentId, context.domain, deps.p) : queries.nextPrompt(context.assessmentId, context.domain, null)).then(() => void 0),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {}),
	head: ({ params }) => {
		const name = isDomain(params.domain) ? domainNames[params.domain] : "Assessment";
		return { meta: [
			{ title: `${params.domain} · ${name} — Higher Education Assessment` },
			{
				name: "description",
				content: `Assessment questions for ${name}.`
			},
			{
				property: "og:title",
				content: `${params.domain} · ${name}`
			},
			{
				property: "og:description",
				content: `Assessment questions for ${name}.`
			}
		] };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
