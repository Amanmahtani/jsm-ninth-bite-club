import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/restaurants";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead(
    "Privacy policy",
    "How JSM Collective collects, uses, and protects your information.",
  ),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <main className="page-content legal-page">
      <div className="eyebrow">JSM Collective</div>
      <h1 className="page-title">Privacy policy</h1>
      <p className="text-sm text-muted-foreground mt-2">Last updated December 2026.</p>

      <h2>What we collect</h2>
      <ul>
        <li>Account details you provide: name, email address, and password (stored securely, never in plain text).</li>
        <li>Dining activity recorded against your account: brand visited, amount, date, and whether a visit used a reward.</li>
        <li>Which restaurants you save as favorites.</li>
        <li>If you use our mobile app, a device push notification token, so we can send you updates about offers and events.</li>
        <li>Basic account metadata: when you signed up and when you last signed in.</li>
      </ul>

      <h2>What we don't collect</h2>
      <ul>
        <li>We do not collect payment card details — dining bills are recorded by outlet staff, not charged through this app.</li>
        <li>We do not track your location.</li>
        <li>Camera access is used only to scan membership QR codes at checkout and is never recorded or stored.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To run your membership: show your rewards, verify your membership pass at participating outlets, and apply discounts.</li>
        <li>To send you push notifications about offers, events, and new menu launches, if you've enabled them.</li>
        <li>To operate the platform: outlet staff can verify an active membership pass at the outlet they're assigned to; they cannot see your dining history or personal details beyond your name.</li>
      </ul>

      <h2>Who can see your data</h2>
      <p>
        Your dining activity and account details are visible only to you and to JSM Collective's
        platform administrators. Outlet staff can only verify that a membership pass is valid —
        they cannot browse member lists or dining history.
      </p>

      <h2>Data retention and deletion</h2>
      <p>
        We keep your account and dining history for as long as your account is active. To request
        deletion of your account and associated data, contact us using the details below.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy or your data: email{" "}
        <a href="mailto:privacy@jsmcorp.in">privacy@jsmcorp.in</a>.
      </p>
    </main>
  );
}
