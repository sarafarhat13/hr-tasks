import { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Circle,
  ClipboardList,
  Edit3,
  FileText,
  Link2,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useOnboarding } from "../context/useOnboarding";
import type { OnboardingTask, TaskStatus } from "../types";
import { Modal } from "./Modal";
import { FormRenderer } from "./FormRenderer";

const STATUS_META: Record<
  TaskStatus,
  { label: string; classes: string; icon: typeof Circle }
> = {
  pending: {
    label: "Pending",
    classes: "bg-slate-100 text-slate-700",
    icon: Circle,
  },
  in_progress: {
    label: "In progress",
    classes: "bg-amber-100 text-amber-800",
    icon: Loader2,
  },
  completed: {
    label: "Completed",
    classes: "bg-green-100 text-green-800",
    icon: CheckCircle2,
  },
};

interface PrefilledLink {
  schemaId: string;
}

interface TaskTimelineProps {
  prefilledLink?: PrefilledLink | null;
  onConsumePrefilledLink?: () => void;
}

export function TaskTimeline({
  prefilledLink,
  onConsumePrefilledLink,
}: TaskTimelineProps) {
  const {
    tasks,
    schemas,
    addTask,
    updateTask,
    deleteTask,
    submitTaskForm,
    resetTask,
    attachSchemaToTask,
  } = useOnboarding();

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => a.dueDay - b.dueDay || a.order - b.order),
    [tasks],
  );

  const activeTask = sortedTasks.find((t) => t.id === activeTaskId) ?? null;
  const editingTask = sortedTasks.find((t) => t.id === editingTaskId) ?? null;

  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Onboarding progress
            </h3>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {completedCount}/{tasks.length} tasks complete
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden h-2 w-56 overflow-hidden rounded-full bg-slate-100 sm:block">
              <div
                className="h-full bg-primary-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-medium text-slate-700">
              {progress}%
            </span>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setCreating(true)}
            >
              <Plus size={16} /> New task
            </button>
          </div>
        </div>
      </div>

      <ol className="relative space-y-4 border-l-2 border-slate-200 pl-6">
        {sortedTasks.length === 0 ? (
          <li className="card">
            <p className="text-sm text-slate-500">
              No onboarding tasks yet. Click <strong>New task</strong> to add
              one.
            </p>
          </li>
        ) : null}
        {sortedTasks.map((task) => {
          const schema = schemas.find((s) => s.id === task.schemaId) ?? null;
          const meta = STATUS_META[task.status];
          const Icon = meta.icon;
          return (
            <li key={task.id} className="relative">
              <span
                className={`absolute -left-[37px] top-2 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-slate-50 ${
                  task.status === "completed"
                    ? "bg-green-500 text-white"
                    : task.status === "in_progress"
                    ? "bg-amber-500 text-white"
                    : "bg-white text-slate-400 ring-slate-100 border border-slate-300"
                }`}
              >
                <Icon
                  size={14}
                  className={task.status === "in_progress" ? "animate-spin" : ""}
                />
              </span>

              <article
                className={`card-hover cursor-pointer ${
                  task.status === "completed"
                    ? "border-green-200 bg-green-50/50"
                    : ""
                }`}
                onClick={() => setActiveTaskId(task.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveTaskId(task.id);
                  }
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`badge ${meta.classes}`}>
                        <Icon
                          size={12}
                          className={
                            task.status === "in_progress" ? "animate-spin" : ""
                          }
                        />
                        {meta.label}
                      </span>
                      <span className="badge bg-slate-100 text-slate-600">
                        <Calendar size={12} /> Day {task.dueDay}
                      </span>
                      {schema ? (
                        <span className="badge bg-primary-100 text-primary-700">
                          <FileText size={12} />
                          {schema.title}
                        </span>
                      ) : (
                        <span className="badge bg-slate-100 text-slate-500">
                          <FileText size={12} /> No form
                        </span>
                      )}
                    </div>
                    <h4 className="mt-3 text-base font-semibold text-slate-900">
                      {task.title}
                    </h4>
                    <p className="mt-1 text-sm text-slate-600">
                      {task.description}
                    </p>
                  </div>
                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      onClick={() => setEditingTaskId(task.id)}
                      aria-label="Edit task"
                      title="Edit task"
                    >
                      <Edit3 size={16} />
                    </button>
                    {task.status === "completed" ? (
                      <button
                        type="button"
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        onClick={() => resetTask(task.id)}
                        aria-label="Reset task"
                        title="Reset task"
                      >
                        <RotateCcw size={16} />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="rounded-md p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600"
                      onClick={() => {
                        if (confirm(`Delete task "${task.title}"?`))
                          deleteTask(task.id);
                      }}
                      aria-label="Delete task"
                      title="Delete task"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      {/* Active task / form modal */}
      <Modal
        open={Boolean(activeTask)}
        onClose={() => setActiveTaskId(null)}
        title={activeTask?.title ?? ""}
        description={activeTask?.description}
        maxWidth="max-w-2xl"
      >
        {activeTask ? (
          <ActiveTaskBody
            task={activeTask}
            onSubmit={(values) => {
              submitTaskForm(activeTask.id, values);
            }}
            onAttachSchema={(schemaId) =>
              attachSchemaToTask(activeTask.id, schemaId)
            }
            onMarkInProgress={() => {
              if (activeTask.status === "pending") {
                updateTask({ ...activeTask, status: "in_progress" });
              }
            }}
          />
        ) : null}
      </Modal>

      {/* Task editor modal */}
      <Modal
        open={Boolean(editingTask) || creating}
        onClose={() => {
          setEditingTaskId(null);
          setCreating(false);
        }}
        title={editingTask ? "Edit task" : "New onboarding task"}
        maxWidth="max-w-xl"
      >
        <TaskEditor
          task={editingTask}
          prefilledSchemaId={creating ? prefilledLink?.schemaId : undefined}
          onSave={(payload) => {
            if (editingTask) {
              updateTask({ ...editingTask, ...payload });
            } else {
              addTask({
                ...payload,
                status: "pending",
                submission: null,
                completedAt: null,
              });
              if (prefilledLink) onConsumePrefilledLink?.();
            }
            setEditingTaskId(null);
            setCreating(false);
          }}
          onCancel={() => {
            setEditingTaskId(null);
            setCreating(false);
          }}
        />
      </Modal>
    </div>
  );
}

interface ActiveTaskBodyProps {
  task: OnboardingTask;
  onSubmit: (values: Record<string, unknown>) => void;
  onAttachSchema: (schemaId: string | null) => void;
  onMarkInProgress: () => void;
}

function ActiveTaskBody({
  task,
  onSubmit,
  onAttachSchema,
  onMarkInProgress,
}: ActiveTaskBodyProps) {
  const { schemas } = useOnboarding();
  const schema = schemas.find((s) => s.id === task.schemaId) ?? null;

  if (!schema) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <p className="font-medium">No form attached to this task yet.</p>
          <p className="mt-1 text-sm">
            Choose a form from the library to render it here, or attach one
            from the Form Builder.
          </p>
        </div>
        <div>
          <label className="label">Attach a form</label>
          <select
            className="input-base"
            value=""
            onChange={(e) => {
              if (e.target.value) {
                onAttachSchema(e.target.value);
                onMarkInProgress();
              }
            }}
          >
            <option value="">Select a form...</option>
            {schemas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-primary-50 px-4 py-2.5 text-sm text-primary-900">
        <span className="inline-flex items-center gap-2">
          <ClipboardList size={16} />
          Form: <strong>{schema.title}</strong>
        </span>
        <button
          type="button"
          onClick={() => onAttachSchema(null)}
          className="inline-flex items-center gap-1 text-xs text-primary-700 hover:text-primary-900"
        >
          <X size={12} /> Detach
        </button>
      </div>
      <FormRenderer
        schema={schema}
        task={task}
        onSubmit={(v) => {
          onSubmit(v);
        }}
      />
    </div>
  );
}

interface TaskEditorProps {
  task: OnboardingTask | null;
  prefilledSchemaId?: string;
  onSave: (
    payload: Pick<
      OnboardingTask,
      "title" | "description" | "dueDay" | "schemaId"
    >,
  ) => void;
  onCancel: () => void;
}

function TaskEditor({
  task,
  prefilledSchemaId,
  onSave,
  onCancel,
}: TaskEditorProps) {
  const { schemas } = useOnboarding();
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [dueDay, setDueDay] = useState(task?.dueDay ?? 1);
  const [schemaId, setSchemaId] = useState<string | null>(
    task?.schemaId ?? prefilledSchemaId ?? null,
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim(),
      dueDay: Math.max(1, Number(dueDay) || 1),
      schemaId,
    });
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div>
        <label className="label">Task title</label>
        <input
          className="input-base"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Complete benefits enrollment"
          required
          autoFocus
        />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea
          className="input-base min-h-[90px]"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What does the new hire need to do?"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Due on day</label>
          <input
            type="number"
            min={1}
            className="input-base"
            value={dueDay}
            onChange={(e) => setDueDay(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label">Attached form</label>
          <select
            className="input-base"
            value={schemaId ?? ""}
            onChange={(e) => setSchemaId(e.target.value || null)}
          >
            <option value="">No form</option>
            {schemas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          <p className="helper-text">
            <Link2 size={12} className="mr-1 inline" />
            Forms come from the Form Builder library.
          </p>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          {task ? "Save changes" : "Create task"}
        </button>
      </div>
    </form>
  );
}
