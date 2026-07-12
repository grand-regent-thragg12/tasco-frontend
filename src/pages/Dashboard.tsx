import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useWallet } from "../hooks/useWallet";
import { useTasks } from "../hooks/useTasks";
import { TaskCard } from "../components/TaskCard";
import { EarningsDashboard } from "../components/EarningsDashboard";
import { CurrencyToggle } from "../components/CurrencyToggle";
import type { Asset, Task, TaskStatus, UserRole } from "../types";
import { TASK_STATUS_LABELS } from "../utils/constants";

const STATUS_FILTERS: Array<TaskStatus | "all"> = [
  "all",
  "open",
  "in_progress",
  "submitted",
  "approved",
  "paid",
];

export function Dashboard() {
  const { publicKey } = useWallet();
  const { tasks } = useTasks();
  const [role, setRole] = useState<UserRole>("client");
  const [asset, setAsset] = useState<Asset>("XLM");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");

  const ownedTasks = useMemo<Task[]>(() => {
    const all = tasks.data ?? [];
    return all.filter((task) =>
      role === "client" ? task.clientAddress === publicKey : task.freelancerAddress === publicKey,
    );
  }, [tasks.data, role, publicKey]);

  const scopedTasks = useMemo<Task[]>(
    () =>
      statusFilter === "all" ? ownedTasks : ownedTasks.filter((task) => task.status === statusFilter),
    [ownedTasks, statusFilter],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {role === "client" ? "Your active task projects." : "Your active and available tasks."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg border border-slate-300 p-1 dark:border-slate-700">
            {(["client", "freelancer"] as UserRole[]).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                aria-pressed={role === r}
                className={`rounded-md px-3 py-1 text-sm font-medium capitalize ${
                  role === r
                    ? "bg-brand-500 text-white"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          {role === "client" && (
            <Link
              to="/tasks/new"
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              New Task
            </Link>
          )}
        </div>
      </div>

      {role === "freelancer" && (
        <div className="mt-6">
          <EarningsDashboard tasks={ownedTasks} asset={asset} />
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              aria-pressed={statusFilter === status}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                statusFilter === status
                  ? "bg-brand-500 text-white"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {status === "all" ? "All" : TASK_STATUS_LABELS[status]}
            </button>
          ))}
        </div>
        <CurrencyToggle value={asset} onChange={setAsset} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tasks.isLoading && <p className="text-sm text-slate-500">Loading tasks…</p>}
        {tasks.isError && <p className="text-sm text-red-500">Could not load tasks.</p>}
        {!tasks.isLoading && scopedTasks.length === 0 && (
          <p className="text-sm text-slate-500 dark:text-slate-400">No tasks match this view yet.</p>
        )}
        {scopedTasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
}
