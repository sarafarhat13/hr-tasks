export type FieldType =
  | "text"
  | "textarea"
  | "email"
  | "number"
  | "date"
  | "select"
  | "checkbox";

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required: boolean;
  options?: string[];
  helperText?: string;
}

export interface FormSchema {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
  createdAt: number;
}

export type TaskStatus = "pending" | "in_progress" | "completed";

export interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  dueDay: number;
  status: TaskStatus;
  schemaId: string | null;
  submission: Record<string, unknown> | null;
  completedAt: number | null;
  order: number;
}
