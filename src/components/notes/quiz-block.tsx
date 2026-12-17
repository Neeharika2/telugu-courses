"use client";

import { useState } from "react";
import { CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { inlineText } from "./highlight";

/*
 * A quick check:
 *
 *   ```quiz
 *   What does `7 / 2` print in C++?
 *   - 3.5
 *   + 3
 *   - 4
 *   > Both are int, so the decimal part is dropped.
 *   ```
 *
 * "+" marks the right answer, "-" a wrong one, ">" the explanation.
 */

export function parseQuiz(source: string) {
  const question: string[] = [];
  const options: { text: string; right: boolean }[] = [];
  const why: string[] = [];
  for (const line of source.replace(/\r/g, "").split("\n")) {
    if (/^[+-]\s/.test(line)) options.push({ text: line.slice(2).trim(), right: line[0] === "+" });
    else if (line.startsWith(">")) why.push(line.slice(1).trim());
    else if (line.trim() && options.length === 0) question.push(line.trim());
  }
  return { question: question.join(" "), options, why: why.join(" ") };
}

export function QuizBlock({ source, onAnswer }: { source: string; onAnswer?: (right: boolean) => void }) {
  const quiz = parseQuiz(source);
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const correct = answered && quiz.options[picked]?.right;

  return (
    <div className="nv-card not-prose p-4 sm:p-5">
      <p className="flex items-start gap-2 text-[15px] font-semibold leading-snug text-ink">
        <CircleHelp className="mt-0.5 size-4.5 shrink-0 text-marigold" />
        <span>{inlineText(quiz.question)}</span>
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {quiz.options.map((option, index) => {
          const state = !answered ? "idle" : option.right ? "right" : index === picked ? "wrong" : "dim";
          return (
            <button
              key={index}
              type="button"
              disabled={answered}
              onClick={() => {
                setPicked(index);
                onAnswer?.(option.right);
              }}
              className={cn(
                "nv-option",
                state === "right" && "is-right",
                state === "wrong" && "is-wrong",
                state === "dim" && "opacity-50",
              )}
            >
              <span className="nv-option-key">{String.fromCharCode(65 + index)}</span>
              <span className="min-w-0 text-left">{inlineText(option.text)}</span>
              {state === "right" ? <CheckCircle2 className="ml-auto size-4 shrink-0 text-emerald-700" /> : null}
              {state === "wrong" ? <XCircle className="ml-auto size-4 shrink-0 text-danger" /> : null}
            </button>
          );
        })}
      </div>
      {answered ? (
        <div
          className={cn(
            "nv-caption mt-3 rounded-lg px-3 py-2.5 text-sm leading-relaxed",
            correct ? "bg-emerald-50 text-emerald-900" : "bg-marigold-soft text-marigold-ink",
          )}
        >
          <b>{correct ? "Correct. " : "Not quite. "}</b>
          {inlineText(quiz.why)}
          {!onAnswer && (
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="ml-2 text-xs font-semibold underline underline-offset-2 opacity-70 hover:opacity-100"
            >
              Try again
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
