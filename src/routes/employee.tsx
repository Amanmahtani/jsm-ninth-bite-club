import { createFileRoute } from "@tanstack/react-router";
import { SignInPage } from "@/components/collective/sign-in-page";
import { pageHead } from "@/lib/restaurants";

export const Route = createFileRoute("/employee")({
  head: () => ({
    meta: [
      ...pageHead("Outlet team login", "Authorized JSM Collective outlet team membership verification access.").meta,
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => <SignInPage employee />,
});
