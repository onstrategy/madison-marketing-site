import type { ReactNode } from "react";
import { PasswordGate } from "../client-stories/password-gate";

// The newsletter pages are internal tools, so they sit behind the team password.
// They share one gate: unlocking either page opens both for that browser session.
// Only a salted hash lives here; see password-gate.tsx for what the gate does and
// doesn't protect. To change the password, replace this with the SHA-256 (hex) of
// "newsletter-builder:<new password>".
const GATE_ID = "newsletter-builder";
const PASSWORD_HASH = "a84fba552a97fb31c0fb1eb45962d64a78c3adcd51c82bec90fbc3a3ca6358b3";

export function NewsletterGate({
  pageName,
  submitLabel,
  children,
}: {
  pageName: string;
  submitLabel: string;
  children: ReactNode;
}) {
  return (
    <PasswordGate
      storyId={GATE_ID}
      passwordHash={PASSWORD_HASH}
      pageName={pageName}
      submitLabel={submitLabel}
      activeNavItem={null}
    >
      {children}
    </PasswordGate>
  );
}
