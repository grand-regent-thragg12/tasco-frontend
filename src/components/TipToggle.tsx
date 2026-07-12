import type { Asset } from "../types";
import { formatAmount } from "../utils/format";
import { useTip } from "../hooks/useTip";

interface TipToggleProps {
  baseAmount: number;
  asset: Asset;
  tip: ReturnType<typeof useTip>;
}

export function TipToggle({ baseAmount, asset, tip }: TipToggleProps) {
  const { enabled, mode, value, presets, toggle, setMode, setValue, computeTipAmount, computeTotal } = tip;

  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-slate-900 dark:text-slate-100">Add a tip</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Reward great work with an optional tip on release.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={toggle}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            enabled ? "bg-brand-500" : "bg-slate-300 dark:bg-slate-700"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
              enabled ? "translate-x-5" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>

      {enabled && (
        <div className="mt-4 space-y-3">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setMode("percentage")}
              aria-pressed={mode === "percentage"}
              className={`rounded-md px-2 py-1 text-xs font-medium ${
                mode === "percentage" ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40" : "text-slate-500"
              }`}
            >
              %
            </button>
            <button
              type="button"
              onClick={() => setMode("fixed")}
              aria-pressed={mode === "fixed"}
              className={`rounded-md px-2 py-1 text-xs font-medium ${
                mode === "fixed" ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40" : "text-slate-500"
              }`}
            >
              Fixed
            </button>
          </div>

          {mode === "percentage" ? (
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setValue(preset)}
                  aria-pressed={value === preset}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    value === preset
                      ? "border-brand-500 bg-brand-500 text-white"
                      : "border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          ) : (
            <input
              type="number"
              min={0}
              step="0.01"
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          )}

          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Tip amount</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {formatAmount(computeTipAmount(baseAmount), asset)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-sm dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Total release</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatAmount(computeTotal(baseAmount), asset)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
