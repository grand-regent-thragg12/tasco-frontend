import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "../hooks/useWallet";
import { useTasks } from "../hooks/useTasks";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { CurrencyToggle } from "../components/CurrencyToggle";
import {
  validateAmount,
  validateDeadline,
  validateTaskDescription,
  validateTaskTitle,
} from "../utils/validation";
import { formatAmount } from "../utils/format";
import type { Asset } from "../types";

const STEPS = ["Details", "Price", "Deadline", "Review"] as const;

export function CreateTask() {
  const navigate = useNavigate();
  const { publicKey, connected } = useWallet();
  const { createTask } = useTasks();

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [asset, setAsset] = useState<Asset>("XLM");
  const [amount, setAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validators: Record<number, () => boolean> = {
    0: () => {
      const titleResult = validateTaskTitle(title);
      const descResult = validateTaskDescription(description);
      setErrors({ title: titleResult.error ?? "", description: descResult.error ?? "" });
      return titleResult.valid && descResult.valid;
    },
    1: () => {
      const amountResult = validateAmount(amount);
      setErrors({ amount: amountResult.error ?? "" });
      return amountResult.valid;
    },
    2: () => {
      const deadlineResult = validateDeadline(deadline);
      setErrors({ deadline: deadlineResult.error ?? "" });
      return deadlineResult.valid;
    },
  };

  const goNext = () => {
    if (validators[step] && !validators[step]()) return;
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };
  const goBack = () => setStep((prev) => Math.max(prev - 1, 0));

  const handleSubmit = async () => {
    if (!publicKey) return;
    setSubmitError(null);
    try {
      const task = await createTask.mutateAsync({
        title,
        description,
        asset,
        amount,
        // datetime-local has no timezone info; interpret it in the user's
        // local time and send an unambiguous ISO-8601 UTC timestamp.
        deadline: new Date(deadline).toISOString(),
        clientAddress: publicKey,
      });
      navigate(`/tasks/${task.id}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create task. Please try again.");
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Create a Task</h1>

      <ol className="mt-4 flex gap-2 text-xs">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={`rounded-full px-3 py-1 font-medium ${
              index === step
                ? "bg-brand-500 text-white"
                : index < step
                  ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800"
            }`}
          >
            {label}
          </li>
        ))}
      </ol>

      <div className="mt-6 space-y-4">
        {step === 0 && (
          <>
            <Input
              label="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
              placeholder="Design a landing page hero section"
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Description
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                placeholder="Describe the scope of work, deliverables, and acceptance criteria."
              />
              {errors.description && <span className="text-xs text-red-500">{errors.description}</span>}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <CurrencyToggle value={asset} onChange={setAsset} />
            <Input
              label={`Price (${asset})`}
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              error={errors.amount}
              placeholder="150"
            />
          </>
        )}

        {step === 2 && (
          <Input
            label="Deadline"
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            error={errors.deadline}
          />
        )}

        {step === 3 && (
          <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
            <p>
              <span className="text-slate-500">Title:</span> {title}
            </p>
            <p>
              <span className="text-slate-500">Price:</span> {formatAmount(amount || "0", asset)}
            </p>
            <p>
              <span className="text-slate-500">Deadline:</span> {deadline || "—"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Submitting will create the task, then prompt you to fund escrow from your connected
              wallet.
            </p>
          </div>
        )}
      </div>

      {submitError && <p className="mt-4 text-sm text-red-500">{submitError}</p>}

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={goBack} disabled={step === 0}>
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={goNext}>Next</Button>
        ) : (
          <Button onClick={handleSubmit} disabled={!connected} loading={createTask.isPending}>
            Create &amp; Fund Escrow
          </Button>
        )}
      </div>
    </div>
  );
}
