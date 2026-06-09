import { useMemo, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { FormField, FormSchema, OnboardingTask } from "../types";

interface FormRendererProps {
  schema: FormSchema;
  task: OnboardingTask;
  onSubmit: (values: Record<string, unknown>) => void;
}

const initialValues = (
  schema: FormSchema,
  existing: Record<string, unknown> | null,
): Record<string, unknown> => {
  const seed: Record<string, unknown> = {};
  for (const f of schema.fields) {
    if (existing && f.id in existing) {
      seed[f.id] = existing[f.id];
      continue;
    }
    seed[f.id] = f.type === "checkbox" ? false : "";
  }
  return seed;
};

export function FormRenderer(props: FormRendererProps) {
  return <FormRendererInner key={`${props.schema.id}:${props.task.id}`} {...props} />;
}

function FormRendererInner({ schema, task, onSubmit }: FormRendererProps) {
  const [values, setValues] = useState<Record<string, unknown>>(() =>
    initialValues(schema, task.submission),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [justSubmitted, setJustSubmitted] = useState(false);

  const isCompleted = task.status === "completed";

  const set = (id: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    for (const field of schema.fields) {
      if (!field.required) continue;
      const v = values[field.id];
      if (field.type === "checkbox") {
        if (v !== true) next[field.id] = "Please confirm to continue.";
      } else if (v === "" || v === null || v === undefined) {
        next[field.id] = "This field is required.";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(values);
    setJustSubmitted(true);
  };

  const summaryRows = useMemo(() => {
    if (!task.submission) return [];
    return schema.fields.map((f) => ({
      label: f.label,
      value: formatValue(f, task.submission?.[f.id]),
    }));
  }, [schema.fields, task.submission]);

  if (isCompleted && !justSubmitted) {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-md border border-green-200 bg-green-50 p-4 text-green-800">
          <CheckCircle2 size={20} className="mt-0.5" />
          <div>
            <p className="font-medium">Task completed</p>
            <p className="text-sm text-green-700">
              You submitted this form
              {task.completedAt
                ? ` on ${new Date(task.completedAt).toLocaleString()}`
                : ""}
              .
            </p>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Your submission
          </h4>
          <dl className="grid gap-3 sm:grid-cols-2">
            {summaryRows.map((row, i) => (
              <div key={i}>
                <dt className="text-xs text-slate-500">{row.label}</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    );
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      {justSubmitted ? (
        <div className="flex items-start gap-3 rounded-md border border-green-200 bg-green-50 p-4 text-green-800 animate-fade-in">
          <CheckCircle2 size={20} className="mt-0.5" />
          <div>
            <p className="font-medium">Submitted - task marked complete</p>
            <p className="text-sm text-green-700">
              The task timeline has been updated.
            </p>
          </div>
        </div>
      ) : null}

      {schema.fields.map((field) => (
        <FieldInput
          key={field.id}
          field={field}
          value={values[field.id]}
          error={errors[field.id]}
          onChange={(v) => set(field.id, v)}
        />
      ))}

      <div className="flex justify-end pt-2">
        <button type="submit" className="btn-primary">
          <Send size={16} /> Submit & complete task
        </button>
      </div>
    </form>
  );
}

interface FieldInputProps {
  field: FormField;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
}

function FieldInput({ field, value, error, onChange }: FieldInputProps) {
  const baseId = `field-input-${field.id}`;
  const baseClassName = `input-base ${error ? "border-red-400 focus:border-red-500 focus:ring-red-500/10" : ""}`;
  const ariaInvalid = Boolean(error);
  const stringValue = (value as string) ?? "";

  if (field.type === "checkbox") {
    return (
      <div>
        <label className="inline-flex cursor-pointer items-start gap-2.5 text-sm text-slate-800">
          <input
            id={baseId}
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span>
            {field.label}
            {field.required ? <span className="ml-1 text-red-500">*</span> : null}
          </span>
        </label>
        {field.helperText ? (
          <p className="helper-text ml-6">{field.helperText}</p>
        ) : null}
        {error ? <p className="error-text ml-6">{error}</p> : null}
      </div>
    );
  }

  const renderControl = () => {
    switch (field.type) {
      case "textarea":
        return (
          <textarea
            id={baseId}
            aria-invalid={ariaInvalid}
            className={`${baseClassName} min-h-[120px]`}
            placeholder={field.placeholder}
            value={stringValue}
            onChange={(e) => onChange(e.target.value)}
          />
        );
      case "select":
        return (
          <select
            id={baseId}
            aria-invalid={ariaInvalid}
            className={baseClassName}
            value={stringValue}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">Select an option</option>
            {(field.options ?? []).map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        );
      case "number":
      case "email":
      case "date":
        return (
          <input
            id={baseId}
            aria-invalid={ariaInvalid}
            className={baseClassName}
            type={field.type}
            placeholder={field.placeholder}
            value={stringValue}
            onChange={(e) => onChange(e.target.value)}
          />
        );
      case "text":
      default:
        return (
          <input
            id={baseId}
            aria-invalid={ariaInvalid}
            className={baseClassName}
            type="text"
            placeholder={field.placeholder}
            value={stringValue}
            onChange={(e) => onChange(e.target.value)}
          />
        );
    }
  };

  return (
    <div>
      <label htmlFor={baseId} className="label">
        {field.label}
        {field.required ? <span className="ml-1 text-red-500">*</span> : null}
      </label>
      {renderControl()}
      {field.helperText ? (
        <p className="helper-text">{field.helperText}</p>
      ) : null}
      {error ? <p className="error-text">{error}</p> : null}
    </div>
  );
}

function formatValue(field: FormField, value: unknown): string {
  if (value === undefined || value === null || value === "") return "—";
  if (field.type === "checkbox") return value ? "Yes" : "No";
  return String(value);
}
