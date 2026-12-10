import { Field, Input } from "@/components/ui/input";

export function CodeInput() {
  return (
    <Field label="6-digit code" htmlFor="code">
      <Input
        id="code"
        name="code"
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]{6,7}"
        maxLength={7}
        placeholder="123456"
        autoFocus
        className="text-center font-mono text-lg tracking-[0.4em]"
      />
    </Field>
  );
}
