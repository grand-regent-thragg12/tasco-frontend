import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useTask, useTasks } from "../hooks/useTasks";
import { useTip } from "../hooks/useTip";
import { useWallet } from "../hooks/useWallet";
import { StatusPipeline } from "../components/StatusPipeline";
import { EscrowFlow } from "../components/EscrowFlow";
import { TipToggle } from "../components/TipToggle";
import { Badge } from "../components/Badge";
import { formatAmount, formatDate, truncateAddress } from "../utils/format";

export function TaskDetail() {
  const { taskId } = useParams<{ taskId: string }>();
  const { data: task, isLoading } = useTask(taskId);
  const { updateTaskStatus, acceptTask } = useTasks();
  const { publicKey, connected } = useWallet();
  const queryClient = useQueryClient();
  const tip = useTip();

  if (isLoading) {
    return <p className="mx-auto max-w-3xl px-4 py-10 text-sm text-slate-500">Loading task…</p>;
  }

  if (!task) {
    return <p className="mx-auto max-w-3xl px-4 py-10 text-sm text-red-500">Task not found.</p>;
  }

  const isClient = task.clientAddress === publicKey;
  const isFreelancer = task.freelancerAddress === publicKey;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <div>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{task.title}</h1>
          <Badge tone="info">{formatAmount(task.amount, task.asset)}</Badge>
        </div>
        <p className="mt-2 whitespace-pre-line text-slate-600 dark:text-slate-400">
          {task.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
          <span>Client: {truncateAddress(task.clientAddress)}</span>
          {task.freelancerAddress && <span>Freelancer: {truncateAddress(task.freelancerAddress)}</span>}
          <span>Due {formatDate(task.deadline)}</span>
        </div>
      </div>

      <StatusPipeline status={task.status} />

      {!isClient && !task.freelancerAddress && task.status === "open" && (
        <button
          onClick={() =>
            publicKey && acceptTask.mutate({ taskId: task.id, freelancerAddress: publicKey })
          }
          disabled={!connected || acceptTask.isPending}
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          {connected ? "Accept This Task" : "Connect a wallet to accept this task"}
        </button>
      )}

      {isFreelancer && task.status === "in_progress" && (
        <button
          onClick={() => updateTaskStatus.mutate({ taskId: task.id, status: "submitted" })}
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          Mark Task Complete
        </button>
      )}

      {isClient && task.status === "open" && (
        <EscrowFlow
          task={task}
          action="deposit"
          onSuccess={() => updateTaskStatus.mutate({ taskId: task.id, status: "in_progress" })}
        />
      )}

      {isClient && task.status === "submitted" && (
        <div className="space-y-4">
          <TipToggle baseAmount={Number(task.amount)} asset={task.asset} tip={tip} />
          <EscrowFlow
            task={task}
            action="release"
            tipAmount={tip.enabled ? tip.computeTipAmount(Number(task.amount)).toString() : undefined}
            onSuccess={() =>
              updateTaskStatus.mutate({
                taskId: task.id,
                status: "paid",
                tipAmount: tip.enabled
                  ? tip.computeTipAmount(Number(task.amount)).toString()
                  : undefined,
              })
            }
          />
        </div>
      )}

      {isFreelancer && task.status === "paid" && (
        <EscrowFlow
          task={task}
          action="withdraw"
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ["tasks"] })}
        />
      )}
    </div>
  );
}
