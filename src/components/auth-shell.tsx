import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { Logo } from "./logo";

/** Dark side panel used by the sign-in and sign-up pages on large screens. */
export function AuthAside({ title, points }: { title: string; points: string[] }) {
  return (
    <aside className="relative hidden overflow-hidden bg-night p-12 text-white [--logo-ring:#0c1830] lg:flex lg:flex-col lg:justify-between">
      <svg aria-hidden viewBox="0 0 600 600" className="absolute -right-40 -top-40 size-[640px]">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle
            key={i}
            cx="600"
            cy="0"
            r={120 + i * 70}
            fill="none"
            stroke="#ffffff"
            strokeOpacity={0.12 - i * 0.015}
            strokeWidth="1.5"
          />
        ))}
      </svg>
      <Logo inverted className="relative" />

      <div className="relative max-w-md">
        <p lang="te" className="font-telugu text-lg text-white/60">తెలుగులో నేర్చుకోండి</p>
        <h2 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight">{title}</h2>
        <ul className="mt-8 space-y-3.5 text-sm text-white/75">
          {points.map((item) => (
            <li key={item} className="flex items-center gap-3">
              <span className="grid size-5 place-items-center rounded-full bg-marigold text-white">
                <Check className="size-3" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-white/40">
        © {new Date().getFullYear()} TeluguCourses · telugucourses.in
      </p>
    </aside>
  );
}

/** Logo + home link shown above forms on small screens. */
export function AuthTopBar({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      <Logo />
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-faint hover:text-ink">
        <ArrowLeft className="size-3.5" /> Home
      </Link>
    </div>
  );
}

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
      <AuthTopBar />
      <main className="m-auto w-full max-w-sm py-12">
        <p className="text-sm font-semibold text-marigold-ink">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{title}</h1>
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
      return "Too many codes were requested. Please try again in an hour.";
    case "failed":
      return "We couldn't send the email just now. Please try again in a moment.";
    default:
      return null;
  }
}
