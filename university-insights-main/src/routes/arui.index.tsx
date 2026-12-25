import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/arui/")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/arii" as any, search: search as any });
  },
  component: () => null,
});
