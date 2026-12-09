import type { Metadata } from "next";
import {
  CalendarClock,
  Mail,
  Phone,
  Plus,
  Trash2,
  UserPlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Field,
  Input,
  Select,
  Textarea,
} from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  addLeadAction,
  deleteLeadAction,
  updateLeadStageAction,
} from "@/lib/actions/leads";
import { listLeads } from "@/lib/data";
import { LEAD_SOURCES, LEAD_STAGES } from "@/lib/db/types";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Leads" };

const stageStyles: Record<string, string> = {
  new: "border-t-ink-faint",
  contacted: "border-t-[#3b7fa3]",
  interested: "border-t-marigold",
  payment_pending: "border-t-[#b34a63]",
  converted: "border-t-brand",
};

export default async function AdminLeadsPage() {
  const leads = await listLeads();
  const active = leads.filter((lead) => lead.stage !== "converted").length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            CRM
          </p>
          <h1 className="mt-2 font-display text-3xl tracking-tight">
            Leads pipeline
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {leads.length} leads · {active} still active ·{" "}
            {leads.length - active} converted
          </p>
        </div>
      </div>

      <details className="group mt-6 rounded-card border border-line bg-white/70">
        <summary className="flex items-center justify-between px-5 py-4">
          <span className="inline-flex items-center gap-2 font-medium">
            <span className="grid size-7 place-items-center rounded-full bg-brand-soft text-brand-dark">
              <Plus className="size-4" />
            </span>
            Add a lead
          </span>
          <svg
            viewBox="0 0 16 16"
            className="chevron size-4 text-ink-faint"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 6l4 4 4-4" strokeLinecap="round" />
          </svg>
        </summary>
        <form
          action={addLeadAction}
          className="grid gap-4 border-t border-line p-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <Field label="Name" htmlFor="lead-name">
            <Input id="lead-name" name="name" required placeholder="Full name" />
          </Field>
          <Field label="Email" htmlFor="lead-email">
            <Input
              id="lead-email"
              name="email"
              type="email"
              placeholder="name@example.com"
            />
          </Field>
          <Field label="Phone" htmlFor="lead-phone">
            <Input id="lead-phone" name="phone" placeholder="+91 …" />
          </Field>
          <Field label="Source" htmlFor="lead-source">
            <Select id="lead-source" name="source" defaultValue="Website">
              {LEAD_SOURCES.map((source) => (
                <option key={source}>{source}</option>
              ))}
            </Select>
          </Field>
          <Field label="Stage" htmlFor="lead-stage">
            <Select id="lead-stage" name="stage" defaultValue="new">
              {LEAD_STAGES.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Next follow-up" htmlFor="lead-followup">
            <Input id="lead-followup" name="nextFollowUp" type="date" />
          </Field>
          <Field
            label="Course interest"
            htmlFor="lead-course"
            className="sm:col-span-2"
          >
            <Input
              id="lead-course"
              name="courseInterest"
              placeholder="Full-Stack Web Development in Telugu"
            />
          </Field>
          <Field label="Note" htmlFor="lead-note" className="lg:col-span-3">
            <Textarea
              id="lead-note"
              name="note"
              rows={2}
              placeholder="What did they ask about?"
            />
          </Field>
          <div className="lg:col-span-3">
            <SubmitButton pendingLabel="Adding…">
              <UserPlus className="size-4" /> Add lead
            </SubmitButton>
          </div>
        </form>
      </details>

      <div className="mt-6 overflow-x-auto pb-4">
        <div className="grid min-w-[1080px] grid-cols-5 gap-4">
          {LEAD_STAGES.map((stage) => {
            const column = leads.filter((lead) => lead.stage === stage.id);
            return (
              <section
                key={stage.id}
                className={cn(
                  "rounded-card border border-line border-t-2 bg-white/50",
                  stageStyles[stage.id],
                )}
              >
                <header className="flex items-center justify-between px-4 py-3">
                  <h2 className="text-sm font-medium">{stage.label}</h2>
                  <span className="rounded-full bg-paper-deep px-2 py-0.5 text-[11px] text-ink-soft">
                    {column.length}
                  </span>
                </header>

                <div className="space-y-3 px-3 pb-3">
                  {column.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-line px-3 py-6 text-center text-xs text-ink-faint">
                      No leads here
                    </p>
                  ) : null}

                  {column.map((lead) => (
                    <article
                      key={lead.id}
                      className="rounded-xl border border-line bg-white p-3 shadow-[0_1px_2px_rgba(27,22,17,0.04)]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium leading-snug">
                          {lead.name}
                        </p>
                        <form action={deleteLeadAction}>
                          <input type="hidden" name="leadId" value={lead.id} />
                          <button
                            type="submit"
                            aria-label="Delete lead"
                            className="text-ink-faint transition hover:text-danger"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </form>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline">{lead.source}</Badge>
                        {lead.nextFollowUp ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-ink-faint">
                            <CalendarClock className="size-3" />
                            {formatDate(lead.nextFollowUp)}
                          </span>
                        ) : null}
                      </div>

                      {lead.courseInterest ? (
                        <p className="mt-2 line-clamp-2 text-xs text-ink-soft">
                          {lead.courseInterest}
                        </p>
                      ) : null}

                      {lead.note ? (
                        <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-[11px] leading-relaxed text-ink-faint">
                          {lead.note}
                        </p>
                      ) : null}

                      <div className="mt-2 flex flex-col gap-1 text-[11px] text-ink-faint">
                        {lead.email ? (
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Mail className="size-3" /> {lead.email}
                          </span>
                        ) : null}
                        {lead.phone ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="size-3" /> {lead.phone}
                          </span>
                        ) : null}
                      </div>

                      <form
                        action={updateLeadStageAction}
                        className="mt-3 flex items-center gap-1.5 border-t border-line pt-2.5"
                      >
                        <input type="hidden" name="leadId" value={lead.id} />
                        <select
                          name="stage"
                          defaultValue={lead.stage}
                          aria-label="Move lead to stage"
                          className="h-7 flex-1 rounded-lg border border-line bg-paper px-1.5 text-[11px]"
                        >
                          {LEAD_STAGES.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="rounded-lg bg-brand px-2 py-1 text-[11px] font-medium text-paper"
                        >
                          Move
                        </button>
                      </form>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <p className="mt-2 text-xs text-ink-faint">
        Follow-ups happen over WhatsApp or email. Automated messaging arrives in a
        later phase.
      </p>
    </div>
  );
}
