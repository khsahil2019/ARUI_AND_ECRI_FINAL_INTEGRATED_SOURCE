import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/arii/register")({
  ssr: false,
  beforeLoad: () => {
    throw redirect({
      to: "/arii/login",
      search: { tab: "register" },
    });
  },
  component: () => null,
});
