"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, CircleHelp, RotateCcw, Trophy, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { inlineText } from "./highlight";
import { parseQuiz } from "./quiz-block";

type Next = { href: string; label: string; hint: string } | null;

/**
 * The Quiz tab: every quiz of a notes page, one at a time.
 * Question -> pick an answer -> explanation -> next, then a score with a
 * review of the questions that were missed.
 */
export function QuizRunner({ sources, next }: { sources: string[]; next?: Next }) {
  const quizzes = useMemo(
    () => sources.map(parseQuiz).filter((quiz) => quiz.question && quiz.options.length > 0),
    [sources],
  );
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => quizzes.map(() => null));
  const [finished, setFinished] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const advance = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  // Move focus with the quiz so keyboard and screen reader users keep their place.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus();
  }, [index, finished]);

  if (quizzes.length === 0) return null;

  const total = quizzes.length;
  const quiz = quizzes[index];
  const picked = picks[index];
  const answered = picked !== null && picked !== undefined;
  const correct = answered && Boolean(quiz.options[picked]?.right);
  const score = picks.filter((pick, i) => pick !== null && quizzes[i].options[pick]?.right).length;
  const last = index === total - 1;

  const choose = (option: number) => {
    if (answered) return;
    setPicks((current) => current.map((value, i) => (i === index ? option : value)));
    // Let the explanation render, then put focus on "Next".
    requestAnimationFrame(() => advance.current?.focus());
  };

  const goNext = () => {
    moved.current = true;
    if (last) setFinished(true);
    else setIndex(index + 1);
  };

  const retry = () => {
    moved.current = true;
    setPicks(quizzes.map(() => null));
    setIndex(0);
    setFinished(false);
  };

  if (finished) {
    const missed = quizzes
      .map((item, i) => ({ item, i, pick: picks[i] }))
      .filter(({ item, pick }) => pick === null || !item.options[pick]?.right);
    const perfect = missed.length === 0;
    return (
      <section aria-labelledby="quiz-result" className="space-y-6">
        <div className="rounded-card border border-line bg-white px-5 py-7 text-center sm:px-9">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-marigold-soft text-marigold-ink">
            <Trophy className="size-6" />
          </span>
          <h2
            id="quiz-result"
            ref={heading}
            tabIndex={-1}
            className="focus-quiet mt-4 text-2xl font-extrabold tracking-tight text-ink"
          >
            You scored {score} / {total}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {perfect
              ? "Every answer right. Nicely done."
              : score / total >= 0.6
                ? "Good work. Read through the ones you missed below."
                : "Worth another pass: re-read the notes, then try again."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-ink hover:bg-paper"
            >
              <RotateCcw className="size-4" />
              Retry quiz
            </button>
            {next ? (
              <Link
                href={next.href}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-left text-sm font-semibold text-white hover:bg-brand-dark"
              >
                {next.hint}: {next.label}
                <ArrowRight className="size-4" />
              </Link>
            ) : null}
          </div>
        </div>

        {missed.length > 0 ? (
          <div>
            <h3 className="text-sm font-semibold text-ink">Review: {missed.length === 1 ? "1 question" : `${missed.length} questions`} to look at again</h3>
            <ol className="mt-3 space-y-3">
              {missed.map(({ item, i, pick }) => {
                const right = item.options.find((option) => option.right);
                return (
                  <li key={i} className="rounded-card border border-line bg-white p-4 sm:p-5">
                    <p className="text-xs font-semibold text-ink-faint">Question {i + 1}</p>
                    <p className="mt-1 text-[15px] font-semibold leading-snug text-ink">{inlineText(item.question)}</p>
                    <dl className="mt-3 space-y-1.5 text-sm">
                      <div className="flex items-start gap-2">
                        <XCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />
                        <dt className="sr-only">Your answer</dt>
                        <dd className="text-ink-soft">
                          <span className="font-medium text-ink">Your answer: </span>
                          {pick !== null ? inlineText(item.options[pick].text) : "skipped"}
                        </dd>
                      </div>
                      {right ? (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                          <dt className="sr-only">Correct answer</dt>
                          <dd className="text-ink-soft">
                            <span className="font-medium text-ink">Correct: </span>
                            {inlineText(right.text)}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                    {item.why ? (
                      <p className="mt-3 rounded-lg bg-paper px-3 py-2.5 text-sm leading-relaxed text-ink-soft">
                        {inlineText(item.why)}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <section aria-labelledby="quiz-question" className="rounded-card border border-line bg-white px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex items-center justify-between gap-3 text-xs font-semibold text-ink-soft">
        <span>
          Question {index + 1} of {total}
        </span>
        <span aria-label={`${score} correct so far`}>{score} correct</span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-deep"
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={index + (answered ? 1 : 0)}
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-300"
          style={{ width: `${((index + (answered ? 1 : 0)) / total) * 100}%` }}
        />
      </div>

      <h2
        id="quiz-question"
        ref={heading}
        tabIndex={-1}
        className="focus-quiet mt-6 flex items-start gap-2 text-lg font-bold leading-snug text-ink"
      >
        <CircleHelp aria-hidden className="mt-1 size-5 shrink-0 text-marigold" />
        <span>{inlineText(quiz.question)}</span>
      </h2>

      <div role="group" aria-labelledby="quiz-question" className="mt-5 grid gap-2.5">
        {quiz.options.map((option, i) => {
          const state = !answered ? "idle" : option.right ? "right" : i === picked ? "wrong" : "dim";
          return (
            <button
              key={i}
              type="button"
              aria-disabled={answered}
              onClick={() => choose(i)}
              className={cn(
                "nv-option min-h-11 text-left",
                answered && "cursor-default",
                state === "right" && "is-right",
                state === "wrong" && "is-wrong",
                state === "dim" && "opacity-60",
              )}
            >
              <span className="nv-option-key" aria-hidden>
                {String.fromCharCode(65 + i)}
              </span>
              <span className="min-w-0">{inlineText(option.text)}</span>
              {state === "right" ? (
                <>
                  <CheckCircle2 aria-hidden className="ml-auto size-4 shrink-0 text-emerald-700" />
                  <span className="sr-only">(correct answer)</span>
                </>
              ) : null}
              {state === "wrong" ? (
                <>
                  <XCircle aria-hidden className="ml-auto size-4 shrink-0 text-danger" />
                  <span className="sr-only">(your answer)</span>
                </>
              ) : null}
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {answered ? (
          <div
            className={cn(
              "nv-caption mt-4 rounded-lg px-3.5 py-3 text-sm leading-relaxed",
              correct ? "bg-emerald-50 text-emerald-900" : "bg-marigold-soft text-marigold-ink",
            )}
          >
            <b>{correct ? "Correct. " : "Not quite. "}</b>
            {quiz.why ? inlineText(quiz.why) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-xs text-ink-faint">{answered ? "" : "Pick an answer to see the explanation."}</p>
        <button
          ref={advance}
          type="button"
          onClick={goNext}
          disabled={!answered}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40"
        >
          {last ? "See your score" : "Next question"}
          <ArrowRight className="size-4" />
        </button>
      </div>
    </section>
  );
}
