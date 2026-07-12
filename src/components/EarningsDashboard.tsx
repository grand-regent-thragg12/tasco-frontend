import type { Asset, Task } from "../types";
import { formatAmount } from "../utils/format";

interface EarningsDashboardProps {
  tasks: Task[];
  asset: Asset;
}

function sumByStatus(tasks: Task[], asset: Asset, statuses: Task["status"][]): number {
  return tasks
    .filter((task) => task.asset === asset && statuses.includes(task.status))
    .reduce((total, task) => total + Number(task.amount) + Number(task.tipAmount ?? 0), 0);
}

export function EarningsDashboard({ tasks, asset }: EarningsDashboardProps) {
  const lifetimeEarnings = sumByStatus(tasks, asset, ["paid"]);
  const pendingReleases = sumByStatus(tasks, asset, ["approved"]);
  const inProgressValue = sumByStatus(tasks, asset, ["in_progress", "submitted"]);

  const stats = [
    { label: "Lifetime earnings", value: lifetimeEarnings },
    { label: "Pending release", value: pendingReleases },
    { label: "In-progress value", value: inProgressValue },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
        >
          <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {formatAmount(stat.value, asset)}
          </p>
        </div>
      ))}
    </div>
  );
}
