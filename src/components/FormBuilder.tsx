import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  FilePlus,
  Hash,
  Link2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Type,
} from "lucide-react";
import { useOnboarding } from "../context/useOnboarding";
import type { FieldType, FormField, FormSchema } from "../types";

const FIELD_TYPE_OPTIONS: { value: FieldType; label: string }[] = [
  { value: "text", label: "Short text" },
  { value: "textarea", label: "Long text" },
  { value: "email", label: "Email" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "select", label: "Dropdown" },
  { value: "checkbox", label: "Checkbox" },
];

const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const emptyField = (): FormField => ({
  id: `field-${uid()}`,
  label: "Untitled question",
  type: "text",
  placeholder: "",
  required: false,
});

interface FormBuilderProps {
  onLinkSchema?: (schemaId: string) => void;
}

export function FormBuilder({ onLinkSchema }: FormBuilderProps) {
  const {
    schemas,
    tasks,
    addSchema,
    updateSchema,
    deleteSchema,
  } = useOnboarding();

  const [editingSchemaId, setEditingSchemaId] = useState<string | null>(null);
  const [draft, setDraft] = useState<FormSchema | null>(null);
  const [showJson, setShowJson] = useState(false);

  const editingSchema = useMemo(
    () => schemas.find((s) => s.id === editingSchemaId) ?? null,
    [schemas, editingSchemaId],
  );

  const startNew = () => {
    const schema: FormSchema = {
      id: `schema-${uid()}`,
      title: "New form",
      description: "",
      fields: [emptyField()],
      createdAt: Date.now(),
    };
    setDraft(schema);
    setEditingSchemaId(schema.id);
  };

  const startEdit = (schema: FormSchema) => {
    setDraft(JSON.parse(JSON.stringify(schema)) as FormSchema);
    setEditingSchemaId(schema.id);
    setShowJson(false);
  };

  const cancelEdit = () => {
    setDraft(null);
    setEditingSchemaId(null);
    setShowJson(false);
  };

  const saveDraft = () => {
    if (!draft) return;
    if (editingSchema) {
      updateSchema(draft);
    } else {
      addSchema(draft);
    }
    setDraft(null);
    setEditingSchemaId(null);
    setShowJson(false);
  };

  const updateDraft = (patch: Partial<FormSchema>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const updateField = (fieldId: string, patch: Partial<FormField>) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            fields: prev.fields.map((f) =>
              f.id === fieldId ? { ...f, ...patch } : f,
            ),
          }
        : prev,
    );
  };

  const removeField = (fieldId: string) => {
    setDraft((prev) =>
      prev
        ? { ...prev, fields: prev.fields.filter((f) => f.id !== fieldId) }
        : prev,
    );
  };

  const moveField = (fieldId: string, direction: -1 | 1) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const idx = prev.fields.findIndex((f) => f.id === fieldId);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= prev.fields.length) return prev;
      const next = [...prev.fields];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, fields: next };
    });
  };

  const addField = () => {
    setDraft((prev) =>
      prev ? { ...prev, fields: [...prev.fields, emptyField()] } : prev,
    );
  };

  const taskCountFor = (schemaId: string) =>
    tasks.filter((t) => t.schemaId === schemaId).length;

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <aside className="card h-fit">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Form Library
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              JSON schemas you can attach to tasks.
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={startNew}>
            <Plus size={16} /> New
          </button>
        </div>

        <ul className="mt-5 space-y-2">
          {schemas.length === 0 ? (
            <li className="rounded-md border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">
              No forms yet. Click <span className="font-medium">New</span> to
              create one.
            </li>
          ) : null}

          {schemas.map((schema) => {
            const isActive = schema.id === editingSchemaId;
            const usage = taskCountFor(schema.id);
            return (
              <li key={schema.id}>
                <button
                  type="button"
                  onClick={() => startEdit(schema)}
                  className={`flex w-full items-start justify-between gap-3 rounded-md border px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? "border-primary-500 bg-primary-50"
                      : "border-slate-200 hover:border-primary-300 hover:bg-primary-50/40"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <FilePlus size={14} className="text-primary-600" />
                      <span className="truncate text-sm font-medium text-slate-900">
                        {schema.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {schema.fields.length} field
                      {schema.fields.length === 1 ? "" : "s"} · used in {usage}{" "}
                      task{usage === 1 ? "" : "s"}
                    </p>
                  </div>
                  {onLinkSchema ? (
                    <span
                      role="button"
                      tabIndex={0}
                      title="Attach to a task"
                      onClick={(e) => {
                        e.stopPropagation();
                        onLinkSchema(schema.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          e.stopPropagation();
                          onLinkSchema(schema.id);
                        }
                      }}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-primary-600"
                    >
                      <Link2 size={14} />
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <section className="card">
        {!draft ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Pencil size={28} className="text-slate-300" />
            <h3 className="mt-3 text-base font-semibold text-slate-700">
              Pick a form on the left or create a new one
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              The Form Builder produces JSON schemas. Each schema can be linked
              to one or more onboarding tasks - submitting that form will mark
              the task complete.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <input
                  className="w-full border-0 bg-transparent text-2xl font-semibold text-slate-900 focus:outline-none"
                  value={draft.title}
                  onChange={(e) => updateDraft({ title: e.target.value })}
                  placeholder="Form title"
                />
                <input
                  className="mt-1 w-full border-0 bg-transparent text-sm text-slate-500 focus:outline-none"
                  value={draft.description ?? ""}
                  onChange={(e) =>
                    updateDraft({ description: e.target.value })
                  }
                  placeholder="Optional description"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setShowJson((v) => !v)}
                >
                  <Code2 size={16} />
                  {showJson ? "Hide JSON" : "View JSON"}
                </button>
                {editingSchema ? (
                  <button
                    type="button"
                    className="btn-ghost text-red-600 hover:bg-red-50"
                    onClick={() => {
                      if (
                        confirm(
                          "Delete this form? Linked tasks will lose their attached form.",
                        )
                      ) {
                        deleteSchema(editingSchema.id);
                        cancelEdit();
                      }
                    }}
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                ) : null}
                <button type="button" className="btn-secondary" onClick={cancelEdit}>
                  Cancel
                </button>
                <button type="button" className="btn-primary" onClick={saveDraft}>
                  <Save size={16} /> Save form
                </button>
              </div>
            </header>

            <div className="space-y-4">
              {draft.fields.map((field, index) => (
                <FieldEditor
                  key={field.id}
                  field={field}
                  index={index}
                  total={draft.fields.length}
                  onChange={(patch) => updateField(field.id, patch)}
                  onRemove={() => removeField(field.id)}
                  onMove={(dir) => moveField(field.id, dir)}
                />
              ))}
              <button
                type="button"
                onClick={addField}
                className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-slate-300 px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:border-primary-400 hover:bg-primary-50/50 hover:text-primary-700"
              >
                <Plus size={16} /> Add field
              </button>
            </div>

            {showJson ? <SchemaJsonView schema={draft} /> : null}
          </div>
        )}
      </section>
    </div>
  );
}

interface FieldEditorProps {
  field: FormField;
  index: number;
  total: number;
  onChange: (patch: Partial<FormField>) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}

function FieldEditor({
  field,
  index,
  total,
  onChange,
  onRemove,
  onMove,
}: FieldEditorProps) {
  const showOptions = field.type === "select";
  const showPlaceholder =
    field.type !== "checkbox" && field.type !== "date" && field.type !== "select";

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {field.type === "number" ? (
            <Hash size={14} />
          ) : (
            <Type size={14} />
          )}
          Field {index + 1} of {total}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="rounded-md p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label="Move up"
          >
            <ChevronUp size={16} />
          </button>
          <button
            type="button"
            className="rounded-md p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label="Move down"
          >
            <ChevronDown size={16} />
          </button>
          <button
            type="button"
            className="rounded-md p-1.5 text-red-500 hover:bg-red-50"
            onClick={onRemove}
            aria-label="Delete field"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">Label</label>
          <input
            className="input-base"
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Field type</label>
          <select
            className="input-base"
            value={field.type}
            onChange={(e) =>
              onChange({
                type: e.target.value as FieldType,
                options:
                  e.target.value === "select"
                    ? field.options ?? ["Option 1"]
                    : undefined,
              })
            }
          >
            {FIELD_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {showPlaceholder ? (
          <div className="md:col-span-2">
            <label className="label">Placeholder</label>
            <input
              className="input-base"
              value={field.placeholder ?? ""}
              onChange={(e) => onChange({ placeholder: e.target.value })}
            />
          </div>
        ) : null}

        <div className="md:col-span-2">
          <label className="label">Helper text</label>
          <input
            className="input-base"
            placeholder="Shown below the field"
            value={field.helperText ?? ""}
            onChange={(e) => onChange({ helperText: e.target.value })}
          />
        </div>

        {showOptions ? (
          <div className="md:col-span-2">
            <label className="label">Options (one per line)</label>
            <textarea
              className="input-base min-h-[100px]"
              value={(field.options ?? []).join("\n")}
              onChange={(e) =>
                onChange({
                  options: e.target.value
                    .split("\n")
                    .map((o) => o.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
        ) : null}

        <div className="md:col-span-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              checked={field.required}
              onChange={(e) => onChange({ required: e.target.checked })}
            />
            Required field
          </label>
        </div>
      </div>
    </div>
  );
}

function SchemaJsonView({ schema }: { schema: FormSchema }) {
  const json = JSON.stringify(schema, null, 2);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-900 p-0 text-sm">
      <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2 text-xs uppercase tracking-wider text-slate-300">
        <span>JSON schema output</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-200 hover:bg-slate-800"
        >
          <Copy size={12} /> {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs text-slate-100">
        {json}
      </pre>
    </div>
  );
}
