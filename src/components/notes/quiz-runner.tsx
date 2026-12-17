"use client";

import { useState } from "react";
import { QuizBlock } from "./quiz-block";

export function QuizRunner({ sources }: { sources: string[] }) {
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [attempt, setAttempt] = useState(0);
  const results = Object.values(answers);
  return (
    <section className="space-y-3 p-3">
      <div className="flex items-center justify-between gap-3 px-1 text-sm font-semibold">
        <span aria-live="polite">
          {results.length} of {sources.length} answered · {results.filter(Boolean).length} correct
        </span>
        <button
          className="text-brand hover:underline"
          onClick={() => {
            setAnswers({});
            setAttempt(attempt + 1);
          }}
        >
          Retry quiz
        </button>
      </div>
      {sources.map((source, i) => (
        <QuizBlock
          key={attempt + "-" + i}
          source={source}
          onAnswer={(right) => setAnswers((previous) => ({ ...previous, [i]: right }))}
        />
      ))}
    </section>
  );
}
