import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Course } from "@/lib/db/types";

const accents = ["teal", "indigo", "rose", "amber", "sky", "emerald"];

export function CourseForm({
  action,
  course,
  categories,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  course?: Course;
  categories: string[];
  submitLabel: string;
}) {
  return (
    <form action={action} className="space-y-6">
      {course ? <input type="hidden" name="id" value={course.id} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Title" htmlFor="title" className="sm:col-span-2">
          <Input
            id="title"
            name="title"
            required
            defaultValue={course?.title}
            placeholder="Full-Stack Web Development in Telugu"
          />
        </Field>

        <Field
          label="Slug"
          htmlFor="slug"
          hint="Leave blank to generate from the title."
        >
          <Input
            id="slug"
            name="slug"
            defaultValue={course?.slug}
            placeholder="full-stack-web-development-telugu"
          />
        </Field>

        <Field label="Category" htmlFor="category">
          <Input
            id="category"
            name="category"
            list="category-options"
            defaultValue={course?.category ?? "Development"}
          />
          <datalist id="category-options">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </Field>

        <Field label="Subtitle" htmlFor="subtitle" className="sm:col-span-2">
          <Input
            id="subtitle"
            name="subtitle"
            defaultValue={course?.subtitle}
            placeholder="One sentence that explains the promise of the course."
          />
        </Field>

        <Field label="Description" htmlFor="description" className="sm:col-span-2">
          <Textarea
            id="description"
            name="description"
            rows={5}
            defaultValue={course?.description}
            placeholder="What the course covers, who it is for, and what they will build."
          />
        </Field>

        <Field label="Level" htmlFor="level">
          <Select id="level" name="level" defaultValue={course?.level ?? "Beginner"}>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </Select>
        </Field>

        <Field label="Language" htmlFor="language">
          <Input
            id="language"
            name="language"
            defaultValue={course?.language ?? "Telugu"}
          />
        </Field>

        <Field
          label="Price (INR)"
          htmlFor="priceInr"
          hint="Set 0 for a free course. Billing is currently off."
        >
          <Input
            id="priceInr"
            name="priceInr"
            type="number"
            min={0}
            step={1}
            defaultValue={course?.priceInr ?? 0}
          />
        </Field>

        <Field label="Cover accent" htmlFor="accent">
          <Select id="accent" name="accent" defaultValue={course?.accent ?? "teal"}>
            {accents.map((accent) => (
              <option key={accent} value={accent}>
                {accent}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Status" htmlFor="status">
          <Select id="status" name="status" defaultValue={course?.status ?? "draft"}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </Select>
        </Field>

        <Field
          label="Outcomes"
          htmlFor="outcomes"
          hint="One per line. Shown on the course page."
          className="sm:col-span-2"
        >
          <Textarea
            id="outcomes"
            name="outcomes"
            rows={4}
            defaultValue={course?.outcomes.join("\n")}
            placeholder={"Build responsive websites\nWrite modern JavaScript"}
          />
        </Field>

        <Field
          label="Requirements"
          htmlFor="requirements"
          hint="One per line."
          className="sm:col-span-2"
        >
          <Textarea
            id="requirements"
            name="requirements"
            rows={3}
            defaultValue={course?.requirements.join("\n")}
            placeholder={"A laptop with internet access\nNo prior experience needed"}
          />
        </Field>
      </div>

      <div className="flex items-center gap-3 border-t border-line pt-5">
        <SubmitButton pendingLabel="Saving…">{submitLabel}</SubmitButton>
        <p className="text-xs text-ink-faint">
          Changes are saved to the local demo database.
        </p>
      </div>
    </form>
  );
}
