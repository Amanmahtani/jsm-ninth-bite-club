import { createFileRoute } from "@tanstack/react-router";
import { SignInPage } from "@/components/collective/sign-in-page";
import { pageHead } from "@/lib/restaurants";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      ...pageHead(
        "Admin login",
        "Authorized JSM Collective outlet access for customer membership verification.",
      ).meta,
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => <SignInPage employee />,
});