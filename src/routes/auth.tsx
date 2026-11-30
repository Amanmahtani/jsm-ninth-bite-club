import { createFileRoute } from "@tanstack/react-router";
import { SignInPage } from "@/components/collective/sign-in-page";
import { pageHead } from "@/lib/restaurants";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Account sign in", "Sign in to your JSM Collective account and membership."),
  component: SignInPage,
});
