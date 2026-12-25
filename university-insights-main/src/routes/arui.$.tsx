import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/arui/$")({
  beforeLoad: ({ params, search }) => {
    const splat = String((params as any)._splat || "").replace(/^\/+/, "");
    const target = splat ? `/arii/${splat}` : "/arii";
    throw redirect({ to: target as any, search: search as any });
  },
  component: () => null,
});
