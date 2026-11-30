import { createFileRoute } from "@tanstack/react-router";
import { SignInPage } from "@/components/collective/sign-in-page";
import { pageHead } from "@/lib/restaurants";

export const Route = createFileRoute("/employee")({
  head: () =>
    pageHead(
      "Employee login",
      "JSM Collective outlet team sign-in for authorized customer membership checks.",
    ),
  component: () => <SignInPage employee />,
});
