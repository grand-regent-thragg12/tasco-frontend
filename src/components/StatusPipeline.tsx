import type { TaskStatus } from "../types";
import { TASK_STATUS_LABELS, TASK_STATUS_ORDER } from "../utils/constants";

export function StatusPipeline({ status }: { status: TaskStatus }) {
  const currentIndex = TASK_STATUS_ORDER.indexOf(status);

  return (
    <ol className="flex w-full items-center">
      {TASK_STATUS_ORDER.map((step, index) => {
        const isComplete = index <= currentIndex;
        const isLast = index === TASK_STATUS_ORDER.length - 1;

        return (
          <li key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                  isComplete
                    ? "bg-brand-500 text-white"
                    : "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                }`}
              >
                {index + 1}
              </span>
              <span className="whitespace-nowrap text-xs text-slate-600 dark:text-slate-300">
                {TASK_STATUS_LABELS[step]}
              </span>
            </div>
            {!isLast && (
              <div
                className={`mx-2 h-0.5 flex-1 ${
                  index < currentIndex ? "bg-brand-500" : "bg-slate-200 dark:bg-slate-700"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
