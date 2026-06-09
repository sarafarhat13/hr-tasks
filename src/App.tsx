import { useState } from "react";
import { CheckCircle2, FileCog, ListChecks, Sparkles } from "lucide-react";
import { OnboardingProvider } from "./context/OnboardingContext";
import { TaskTimeline } from "./components/TaskTimeline";
import { FormBuilder } from "./components/FormBuilder";

type TabId = "timeline" | "builder";

const TABS: { id: TabId; label: string; icon: typeof ListChecks }[] = [
  { id: "timeline", label: "Task Timeline", icon: ListChecks },
  { id: "builder", label: "Form Builder", icon: FileCog },
];

function AppShell() {
  const [tab, setTab] = useState<TabId>("timeline");
  const [pendingLinkSchemaId, setPendingLinkSchemaId] = useState<string | null>(
    null,
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500 text-white shadow-soft">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">
                HR Tasks
              </p>
              <h1 className="text-base font-semibold text-slate-900">
                New Hire Onboarding
              </h1>
            </div>
          </div>
          <nav className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const isActive = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-white text-primary-700 shadow-soft"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon size={16} />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="mb-8">
          {tab === "timeline" ? (
            <Hero
              eyebrow="Onboarding workflow"
              title="Welcome aboard — let's get you set up"
              description="Click any task to open its form. Submitting the form automatically marks the task complete."
            />
          ) : (
            <Hero
              eyebrow="Form Builder"
              title="Design the forms your new hires fill out"
              description="Each saved form produces a JSON schema that can be linked to one or more onboarding tasks."
            />
          )}
        </div>

        {tab === "timeline" ? (
          <TaskTimeline
            prefilledLink={
              pendingLinkSchemaId ? { schemaId: pendingLinkSchemaId } : null
            }
            onConsumePrefilledLink={() => setPendingLinkSchemaId(null)}
          />
        ) : (
          <FormBuilder
            onLinkSchema={(id) => {
              setPendingLinkSchemaId(id);
              setTab("timeline");
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-primary-500" />
            Built with React, Vite, Tailwind CSS, and Lucide.
          </span>
          <span>
            State persists locally — refresh to keep your progress.
          </span>
        </div>
      </footer>
    </div>
  );
}

interface HeroProps {
  eyebrow: string;
  title: string;
  description: string;
}

function Hero({ eyebrow, title, description }: HeroProps) {
  return (
    <div className="animate-slide-up">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-base text-slate-600">{description}</p>
    </div>
  );
}

export default function App() {
  return (
    <OnboardingProvider>
      <AppShell />
    </OnboardingProvider>
  );
}
