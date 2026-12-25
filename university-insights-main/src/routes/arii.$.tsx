import { createFileRoute, redirect } from "@tanstack/react-router";

const AREE_SEGMENT_MAP: Record<string, string> = {
  assessment: "/arui/assessment",
  overview: "/arui/overview",
  lifecycle: "/arui/lifecycle",
  notifications: "/arui/lifecycle",
  transformation: "/arui/transformation",
  intelligence: "/arui/intelligence",
  evidence: "/arui/evidence",
  profile: "/arui/profile",
  pulse: "/arui/pulse",
  orientation: "/arui/orientation",
  "audience-reports": "/arui/audience-reports",
  sample: "/arui/sample",
  login: "/arui/login",
  register: "/arui/register",
  "request-access": "/arui/request-access",
  "forgot-password": "/arui/forgot-password",
  "reset-password": "/arui/reset-password",
};

export const Route = createFileRoute("/arii/$")({
  beforeLoad: ({ params, search }) => {
    const splat = String((params as any)._splat || "").replace(/^\/+/, "");
    const parts = splat.split("/").filter(Boolean);
    const first = parts[0] || "";
    const rest = parts.slice(1).join("/");
    const base = AREE_SEGMENT_MAP[first] || `/arui/${first || "overview"}`;
    const target = rest ? `${base}/${rest}` : base;
    throw redirect({ to: target as any, search: search as any });
  },
  component: () => null,
});
