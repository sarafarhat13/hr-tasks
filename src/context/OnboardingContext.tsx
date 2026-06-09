import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { FormSchema, OnboardingTask } from "../types";
import {
  OnboardingContext,
  type OnboardingContextValue,
} from "./onboardingContextValue";

const STORAGE_KEY = "hr-onboarding-state-v1";

const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const defaultSchemas: FormSchema[] = [
  {
    id: "schema-personal",
    title: "Personal Information",
    description: "Basic contact details we keep on file.",
    createdAt: Date.now(),
    fields: [
      {
        id: "f-fullname",
        label: "Full Name",
        type: "text",
        placeholder: "Jane Doe",
        required: true,
      },
      {
        id: "f-email",
        label: "Personal Email",
        type: "email",
        placeholder: "you@example.com",
        required: true,
      },
      {
        id: "f-phone",
        label: "Phone Number",
        type: "text",
        placeholder: "+1 (555) 123-4567",
        required: false,
      },
      {
        id: "f-startdate",
        label: "Start Date",
        type: "date",
        required: true,
      },
    ],
  },
  {
    id: "schema-equipment",
    title: "Equipment Request",
    description: "Tell us what gear you need on day one.",
    createdAt: Date.now(),
    fields: [
      {
        id: "f-laptop",
        label: "Preferred Laptop",
        type: "select",
        required: true,
        options: ["MacBook Pro 14\"", "MacBook Pro 16\"", "Dell XPS 15", "ThinkPad X1"],
      },
      {
        id: "f-monitor",
        label: "Number of Monitors",
        type: "number",
        required: true,
        helperText: "Most engineers request 1 or 2.",
      },
      {
        id: "f-accessories",
        label: "Additional Accessories",
        type: "textarea",
        placeholder: "Mechanical keyboard, ergonomic mouse, ...",
        required: false,
      },
    ],
  },
  {
    id: "schema-policies",
    title: "Policy Acknowledgements",
    description: "Confirm you've reviewed our company policies.",
    createdAt: Date.now(),
    fields: [
      {
        id: "f-coc",
        label: "I have read the Code of Conduct",
        type: "checkbox",
        required: true,
      },
      {
        id: "f-security",
        label: "I have read the Security Policy",
        type: "checkbox",
        required: true,
      },
      {
        id: "f-handbook",
        label: "I have read the Employee Handbook",
        type: "checkbox",
        required: true,
      },
    ],
  },
];

const defaultTasks: OnboardingTask[] = [
  {
    id: "task-welcome",
    title: "Welcome & Personal Info",
    description: "Submit your personal details so HR can finalize your file.",
    dueDay: 1,
    status: "pending",
    schemaId: "schema-personal",
    submission: null,
    completedAt: null,
    order: 0,
  },
  {
    id: "task-equipment",
    title: "Request Your Equipment",
    description: "Pick the hardware you'd like delivered to your desk.",
    dueDay: 2,
    status: "pending",
    schemaId: "schema-equipment",
    submission: null,
    completedAt: null,
    order: 1,
  },
  {
    id: "task-policies",
    title: "Review Company Policies",
    description: "Acknowledge that you've read our core policies.",
    dueDay: 3,
    status: "pending",
    schemaId: "schema-policies",
    submission: null,
    completedAt: null,
    order: 2,
  },
  {
    id: "task-meet",
    title: "Meet Your Team",
    description: "Attend a 30-minute intro call with your new teammates.",
    dueDay: 5,
    status: "pending",
    schemaId: null,
    submission: null,
    completedAt: null,
    order: 3,
  },
];

interface PersistedState {
  schemas: FormSchema[];
  tasks: OnboardingTask[];
}

const loadInitialState = (): PersistedState => {
  if (typeof window === "undefined") {
    return { schemas: defaultSchemas, tasks: defaultTasks };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { schemas: defaultSchemas, tasks: defaultTasks };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      schemas: parsed.schemas?.length ? parsed.schemas : defaultSchemas,
      tasks: parsed.tasks?.length ? parsed.tasks : defaultTasks,
    };
  } catch {
    return { schemas: defaultSchemas, tasks: defaultTasks };
  }
};

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [schemas, setSchemas] = useState<FormSchema[]>(
    () => loadInitialState().schemas,
  );
  const [tasks, setTasks] = useState<OnboardingTask[]>(
    () => loadInitialState().tasks,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ schemas, tasks }),
      );
    } catch {
      // storage may be disabled; fail silently
    }
  }, [schemas, tasks]);

  const addSchema = useCallback((schema: FormSchema) => {
    setSchemas((prev) => [...prev, schema]);
  }, []);

  const updateSchema = useCallback((schema: FormSchema) => {
    setSchemas((prev) => prev.map((s) => (s.id === schema.id ? schema : s)));
  }, []);

  const deleteSchema = useCallback((schemaId: string) => {
    setSchemas((prev) => prev.filter((s) => s.id !== schemaId));
    setTasks((prev) =>
      prev.map((t) =>
        t.schemaId === schemaId ? { ...t, schemaId: null } : t,
      ),
    );
  }, []);

  const addTask = useCallback(
    (task: Omit<OnboardingTask, "id" | "order">) => {
      setTasks((prev) => [
        ...prev,
        { ...task, id: `task-${uid()}`, order: prev.length },
      ]);
    },
    [],
  );

  const updateTask = useCallback((task: OnboardingTask) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }, []);

  const attachSchemaToTask = useCallback(
    (taskId: string, schemaId: string | null) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, schemaId } : t)),
      );
    },
    [],
  );

  const submitTaskForm = useCallback(
    (taskId: string, submission: Record<string, unknown>) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                submission,
                status: "completed",
                completedAt: Date.now(),
              }
            : t,
        ),
      );
    },
    [],
  );

  const resetTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, submission: null, status: "pending", completedAt: null }
          : t,
      ),
    );
  }, []);

  const value = useMemo<OnboardingContextValue>(
    () => ({
      schemas,
      tasks,
      addSchema,
      updateSchema,
      deleteSchema,
      addTask,
      updateTask,
      deleteTask,
      attachSchemaToTask,
      submitTaskForm,
      resetTask,
    }),
    [
      schemas,
      tasks,
      addSchema,
      updateSchema,
      deleteSchema,
      addTask,
      updateTask,
      deleteTask,
      attachSchemaToTask,
      submitTaskForm,
      resetTask,
    ],
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}
