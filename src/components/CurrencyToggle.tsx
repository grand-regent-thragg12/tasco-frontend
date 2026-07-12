import type { Asset } from "../types";
import { SUPPORTED_ASSETS } from "../utils/constants";

interface CurrencyToggleProps {
  value: Asset;
  onChange: (asset: Asset) => void;
}

export function CurrencyToggle({ value, onChange }: CurrencyToggleProps) {
  return (
    <div className="inline-flex rounded-lg border border-slate-300 p-1 dark:border-slate-700">
      {SUPPORTED_ASSETS.map((asset) => (
        <button
          key={asset}
          type="button"
          aria-pressed={value === asset}
          onClick={() => onChange(asset)}
          className={`rounded-md px-3 py-1 text-sm font-medium transition-colors ${
            value === asset
              ? "bg-brand-500 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          {asset}
        </button>
      ))}
    </div>
  );
}
