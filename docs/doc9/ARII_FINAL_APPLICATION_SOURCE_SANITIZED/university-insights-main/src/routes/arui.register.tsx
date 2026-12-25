import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/arui/register")({
  ssr: false,
  beforeLoad: () => {
    throw redirect({
      to: "/arui/login",
      search: { tab: "register" },
    });
  },
  component: () => null,
});
