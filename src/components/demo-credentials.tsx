"use client";

export function DemoCredentials() {
  const fill = (email: string, password: string) => {
    const emailInput = document.getElementById("email") as HTMLInputElement | null;
    const passwordInput = document.getElementById(
      "password",
    ) as HTMLInputElement | null;
    if (emailInput) {
      emailInput.value = email;
      emailInput.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (passwordInput) {
      passwordInput.value = password;
      passwordInput.dispatchEvent(new Event("input", { bubbles: true }));
    }
  };

  return (
    <div className="rounded-xl border border-line bg-white/60 p-4">
      <p className="text-xs font-medium uppercase tracking-widest text-ink-faint">
        Demo accounts
      </p>
      <div className="mt-3 grid gap-2">
        <button
          type="button"
          onClick={() => fill("student@telugucourses.in", "student123")}
          className="flex items-center justify-between rounded-lg border border-line bg-paper px-3 py-2 text-left text-xs transition hover:border-brand/40 hover:bg-white"
        >
          <span>
            <span className="font-medium text-ink">Student</span>
            <span className="ml-2 text-ink-faint">
              student@telugucourses.in
            </span>
          </span>
          <span className="text-ink-faint">student123</span>
        </button>
        <button
          type="button"
          onClick={() => fill("admin@telugucourses.in", "admin123")}
          className="flex items-center justify-between rounded-lg border border-line bg-paper px-3 py-2 text-left text-xs transition hover:border-brand/40 hover:bg-white"
        >
          <span>
            <span className="font-medium text-ink">Admin</span>
            <span className="ml-2 text-ink-faint">admin@telugucourses.in</span>
          </span>
          <span className="text-ink-faint">admin123</span>
        </button>
      </div>
      <p className="mt-2 text-[11px] text-ink-faint">
        Click a row to fill the form. Demo data is stored locally.
      </p>
    </div>
  );
}
