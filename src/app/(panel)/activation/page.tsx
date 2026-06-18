import { Suspense } from "react";
import ActivationFlow from "./ActivationFlow";

export const dynamic = "force-dynamic";

export default function ActivationPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-coffee-cream">Activation</h1>
      <p className="mb-6 text-sm text-coffee-muted">
        Scan the box’s QR (or type its code), set the portal URL + MAC, and the box connects itself.
      </p>
      <Suspense>
        <ActivationFlow />
      </Suspense>
    </div>
  );
}
