import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/arii/")({
  beforeLoad: () => {
    throw redirect({ to: "/arui" });
  },
  component: () => null,
});
