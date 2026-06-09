import { createContext } from "react";
import type { FormSchema, OnboardingTask } from "../types";

export interface OnboardingContextValue {
  schemas: FormSchema[];
  tasks: OnboardingTask[];
  addSchema: (schema: FormSchema) => void;
  updateSchema: (schema: FormSchema) => void;
  deleteSchema: (schemaId: string) => void;
  addTask: (task: Omit<OnboardingTask, "id" | "order">) => void;
  updateTask: (task: OnboardingTask) => void;
  deleteTask: (taskId: string) => void;
  attachSchemaToTask: (taskId: string, schemaId: string | null) => void;
  submitTaskForm: (
    taskId: string,
    submission: Record<string, unknown>,
  ) => void;
  resetTask: (taskId: string) => void;
}

export const OnboardingContext = createContext<OnboardingContextValue | null>(
  null,
);
