import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Simple centred layout for the email-code and password-reset pages. */
export function AuthShell({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col px-6 py-8 sm:px-10">
      <div className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-brand font-telugu text-base leading-none text-paper">
            తె
          </span>
          <span className="font-display">TeluguCourses</span>
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-ink-faint"
        >
          <ArrowLeft className="size-3.5" /> Home
        </Link>
      </div>
      <main className="m-auto w-full max-w-sm py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-3xl tracking-tight">{title}</h1>
        <div className="mt-2 text-sm text-ink-soft">{intro}</div>
        {children}
      </main>
    </div>
  );
}

export function Notice({
  tone,
  children,
}: {
  tone: "error" | "success";
  children: React.ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={
        tone === "error"
          ? "mt-5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger"
          : "mt-5 rounded-xl border border-brand/20 bg-brand-soft px-4 py-3 text-sm text-ink"
      }
    >
      {children}
    </div>
  );
}

/** a***@gmail.com */
export function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!domain) return email;
  return `${name.slice(0, 1)}${"*".repeat(Math.max(2, Math.min(name.length - 1, 6)))}@${domain}`;
}

/** Messages shared by the code pages. */
export function codeError(error: string | undefined, left: string | undefined) {
  switch (error) {
    case "format":
      return "Enter the 6-digit code from the email.";
    case "invalid":
      return `That code isn't right. ${left ?? "A few"} ${left === "1" ? "try" : "tries"} left.`;
    case "expired":
      return "This code has expired or had too many wrong tries. Send a new code.";
    case "wait":
      return "Please wait a minute before asking for another code.";
    case "rate":
      return "Too many codes were sent to this email. Please try again in an hour.";
    case "failed":
      return "We couldn't send the email just now. Please try again in a moment.";
    default:
      return null;
  }
}
