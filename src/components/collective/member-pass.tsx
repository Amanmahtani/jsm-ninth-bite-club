import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useServerFn } from "@tanstack/react-start";
import { QrCode, RefreshCw, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { refreshMemberPass } from "@/lib/membership.functions";
import { memberPassPayload } from "@/lib/member-pass";

export function MemberPassButton() {
  const [open, setOpen] = useState(false);
  const [pass, setPass] = useState<{ token: string; expiresAt: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(0);
  const refresh = useServerFn(refreshMemberPass);
  useEffect(() => {
    if (!open) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [open]);
  async function loadPass() {
    setBusy(true);
    setPass(null);
    setError("");
    setCopied(false);
    try {
      setPass(await refresh());
      setNow(Date.now());
    } catch {
      setError("Your member pass could not load. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  const remaining = pass ? Math.max(0, Math.ceil((Date.parse(pass.expiresAt) - now) / 1000)) : 0;
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
          void loadPass();
        }}
      >
        <QrCode /> My member QR
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="member-pass-dialog">
          <DialogTitle className="font-display text-3xl uppercase">Your member pass</DialogTitle>
          <DialogDescription>JSM Collective membership</DialogDescription>
          <div className="member-qr-surface" aria-label="Member QR code">
            {busy ? (
              <RefreshCw className="animate-spin" aria-label="Loading member pass" />
            ) : pass && remaining > 0 ? (
              <QRCodeSVG
                value={memberPassPayload(pass.token)}
                size={240}
                level="M"
                marginSize={4}
                fgColor="var(--pass-ink)"
                bgColor="var(--pass-paper)"
              />
            ) : (
              <QrCode size={56} />
            )}
          </div>
          {pass && remaining > 0 && (
            <>
              <p className="text-center text-xs text-muted-foreground">
                Valid for {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
              </p>
              <div className="member-code-row">
                <code aria-label="Member code">{pass.token}</code>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={copied ? "Member code copied" : "Copy member code"}
                  title="Copy member code"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(pass.token);
                      setCopied(true);
                    } catch {
                      setError("Copy unavailable. Your member code is shown above.");
                    }
                  }}
                >
                  {copied ? <Check /> : <Copy />}
                </Button>
              </div>
            </>
          )}
          {pass && remaining === 0 && (
            <p role="status" className="text-center text-sm text-coral">
              Pass expired
            </p>
          )}
          {error && (
            <p role="alert" className="auth-status">
              {error}
            </p>
          )}
          <Button variant="outline" disabled={busy} onClick={loadPass}>
            <RefreshCw /> {error ? "Try again" : "Refresh pass"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
