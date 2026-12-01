import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Camera,
  CameraOff,
  ImagePlus,
  ScanLine,
  BadgeCheck,
  CircleX,
  RefreshCw,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BrandLogo } from "./brand-logo";
import { useMember } from "./member-context";
import { restaurants } from "@/lib/restaurants";
import { parseMemberPass } from "@/lib/member-pass";
import { verifyMemberPass, type VerificationResult } from "@/lib/membership.functions";

type Outlet = { id: string; name: string; brand_id: string; active: boolean };
type Props = { outlets: Outlet[]; employeeName: string | null };

function CameraScanner({ onScan }: { onScan: (value: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");
  const callback = useRef(onScan);
  callback.current = onScan;
  useEffect(() => {
    if (!active || !video.current) return;
    const element = video.current;
    let cancelled = false;
    let controls: { stop: () => void } | null = null;
    async function start() {
      try {
        const { BrowserQRCodeReader } = await import("@zxing/browser");
        if (cancelled) return;
        const reader = new BrowserQRCodeReader();
        controls = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } }, audio: false },
          element,
          (result, _error, scanner) => {
            if (cancelled || !result) return;
            cancelled = true;
            scanner.stop();
            setActive(false);
            callback.current(result.getText());
          },
        );
        if (cancelled) controls.stop();
      } catch (e) {
        if (cancelled) return;
        setActive(false);
        setError(
          e instanceof Error && e.name === "NotAllowedError"
            ? "Camera permission was denied. You can use a QR image or member code instead."
            : "Camera unavailable. You can use a QR image or member code instead.",
        );
      }
    }
    void start();
    return () => {
      cancelled = true;
      controls?.stop();
      if (element.srcObject instanceof MediaStream) {
        element.srcObject.getTracks().forEach((track) => track.stop());
      }
      element.srcObject = null;
    };
  }, [active]);
  return (
    <>
      <div className={`scanner-view ${active ? "scanner-active" : ""}`}>
        <video ref={video} muted playsInline aria-label="Membership scanning camera" />
        {!active && (
          <div className="scanner-idle">
            <ScanLine size={62} />
            <span>Member QR</span>
          </div>
        )}
        {active && <div className="scanner-target" aria-hidden="true" />}
      </div>
      {error && (
        <p role="alert" className="auth-status mt-3">
          {error}
        </p>
      )}
      <Button
        className="w-full mt-4"
        variant={active ? "outline" : "default"}
        onClick={() => {
          setError("");
          setActive(!active);
        }}
      >
        {active ? <CameraOff /> : <Camera />}
        {active ? "Stop camera" : "Start camera"}
      </Button>
    </>
  );
}

export function EmployeeScanner({ outlets, employeeName }: Props) {
  const { signOut } = useMember();
  const [selected, setSelected] = useState(outlets[0]?.id ?? "");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [checkedAt, setCheckedAt] = useState("");
  const imageInput = useRef<HTMLInputElement>(null);
  const verify = useServerFn(verifyMemberPass);
  const outlet = outlets.find((item) => item.id === selected);
  const brand = restaurants.find((item) => item.id === outlet?.brand_id);
  async function check(value: string) {
    if (busy) return;
    const token = parseMemberPass(value);
    setError("");
    setResult(null);
    if (!token) {
      setError("This is not a JSM Collective member code.");
      return;
    }
    if (!outlet) {
      setError("Select an assigned outlet first.");
      return;
    }
    setBusy(true);
    try {
      setResult(await verify({ data: { token, outletId: outlet.id } }));
      setCheckedAt(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
      setCode("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not verify membership. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function readImage(file: File | undefined) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024 || !file.type.startsWith("image/")) {
      setError("Choose a QR image smaller than 10 MB.");
      return;
    }
    setError("");
    setResult(null);
    setBusy(true);
    const url = URL.createObjectURL(file);
    let payload: string | null = null;
    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      payload = (await new BrowserQRCodeReader().decodeFromImageUrl(url)).getText();
    } catch {
      setError("No QR code found in this image. Try another image or the member code.");
    } finally {
      URL.revokeObjectURL(url);
      setBusy(false);
    }
    if (payload) await check(payload);
  }
  return (
    <main className="page-content employee-page">
      <div className="title-row">
        <div>
          <div className="eyebrow">JSM Collective · Employee</div>
          <h1 className="page-title">Member check</h1>
        </div>
        <Button variant="outline" size="sm" onClick={signOut}>
          <LogOut /> Sign out
        </Button>
      </div>
      {employeeName && (
        <p className="text-sm text-muted-foreground mb-5">Signed in as {employeeName}</p>
      )}
      <div className="scanner-layout">
        <section className="scanner-tool" aria-label="Member verification">
          {outlets.length > 1 ? (
            <>
              <label className="text-xs text-muted-foreground" htmlFor="outlet-select">
                Your outlet
              </label>
              <Select
                value={selected}
                disabled={busy}
                onValueChange={(id) => {
                  setSelected(id);
                  setResult(null);
                  setError("");
                  setCode("");
                }}
              >
                <SelectTrigger id="outlet-select" className="mt-2 mb-5">
                  <SelectValue placeholder="Select outlet" />
                </SelectTrigger>
                <SelectContent>
                  {outlets.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          ) : (
            <p className="text-xs text-muted-foreground mb-5">{outlet?.name}</p>
          )}
          {busy ? (
            <div className="scanner-view scanner-idle">
              <RefreshCw className="animate-spin" size={40} />
              <span>Checking membership…</span>
            </div>
          ) : result ? (
            <div
              role="status"
              className={`scan-result ${result.status === "verified" ? "scan-verified" : "scan-invalid"}`}
            >
              {result.status === "verified" ? <BadgeCheck size={60} /> : <CircleX size={60} />}
              <h2>{result.status === "verified" ? "Member verified" : "No valid member pass"}</h2>
              {result.status === "verified" ? (
                <>
                  <p className="scan-member-name">{result.memberName ?? "Collective member"}</p>
                  <p>Member · {result.memberReference}</p>
                  <p>
                    {outlet?.name} · {checkedAt}
                  </p>
                </>
              ) : (
                <p>The pass is expired or not recognized. A fresh pass is required.</p>
              )}
              <Button
                variant={result.status === "verified" ? "ticket" : "outline"}
                className="mt-5"
                onClick={() => setResult(null)}
              >
                <ScanLine /> Scan next member
              </Button>
            </div>
          ) : (
            <CameraScanner
              key={selected}
              onScan={(value) => {
                void check(value);
              }}
            />
          )}
          {error && (
            <p role="alert" className="auth-status mt-4">
              {error}
            </p>
          )}
          <input
            ref={imageInput}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="Upload member QR image"
            onChange={(event) => {
              void readImage(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <Button
            variant="outline"
            className="w-full mt-3"
            disabled={busy}
            onClick={() => imageInput.current?.click()}
          >
            <ImagePlus /> Use QR image
          </Button>
          <form
            className="auth-form mt-6"
            onSubmit={(event) => {
              event.preventDefault();
              void check(code);
            }}
          >
            <label>
              Member code
              <input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                maxLength={80}
                placeholder="Enter member code"
                autoComplete="off"
                spellCheck={false}
                required
              />
            </label>
            <Button variant="secondary" type="submit" disabled={busy || !code.trim()}>
              <BadgeCheck /> Verify member
            </Button>
          </form>
        </section>
        <section className="employee-outlet" aria-label="Selected outlet">
          {brand && <BrandLogo restaurant={brand} />}
          <div className="eyebrow mt-5">Assigned outlet</div>
          <h2 className="font-display text-3xl uppercase mt-2 break-words">{outlet?.name}</h2>
          <div className="employee-note">
            <BadgeCheck size={22} />
            <p>
              Membership verification only. Bill recording and reward redemption are not active.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
