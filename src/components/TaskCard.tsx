import { Link } from "react-router-dom";
import type { Task } from "../types";
import { formatAmount, formatDate, truncateAddress } from "../utils/format";
import { TASK_STATUS_LABELS } from "../utils/constants";
import { Badge } from "./Badge";

const STATUS_TONE: Record<Task["status"], "neutral" | "success" | "warning" | "info"> = {
  open: "info",
  in_progress: "warning",
  submitted: "warning",
  approved: "success",
  paid: "success",
};

export function TaskCard({ task }: { task: Task }) {
  return (
    <Link
      to={`/tasks/${task.id}`}
      className="block rounded-xl border border-slate-200 p-4 transition-shadow hover:shadow-md dark:border-slate-800"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">{task.title}</h3>
        <Badge tone={STATUS_TONE[task.status]}>{TASK_STATUS_LABELS[task.status]}</Badge>
      </div>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
        {task.description}
      </p>
      <div className="mt-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span className="font-medium text-slate-900 dark:text-slate-100">
          {formatAmount(task.amount, task.asset)}
        </span>
        <span>Due {formatDate(task.deadline)}</span>
      </div>
      {task.freelancerAddress && (
        <p className="mt-1 text-xs text-slate-400">
          Freelancer: {truncateAddress(task.freelancerAddress)}
        </p>
      )}
    </Link>
  );
}
