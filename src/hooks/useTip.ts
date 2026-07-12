import { useCallback, useMemo, useState } from "react";

export type TipMode = "percentage" | "fixed";

const PRESET_PERCENTAGES = [0, 5, 10, 15, 20];

export function useTip() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<TipMode>("percentage");
  const [value, setValueState] = useState(10);

  const toggle = useCallback(() => setEnabled((prev) => !prev), []);

  // Clamp at the source so the displayed value never shows a negative tip
  // that computeTipAmount would silently zero out anyway.
  const setValue = useCallback((next: number) => {
    setValueState(Number.isFinite(next) ? Math.max(0, next) : 0);
  }, []);

  const computeTipAmount = useCallback(
    (baseAmount: number) => {
      if (!enabled || value <= 0) return 0;
      return mode === "percentage" ? (baseAmount * value) / 100 : value;
    },
    [enabled, mode, value],
  );

  const computeTotal = useCallback(
    (baseAmount: number) => baseAmount + computeTipAmount(baseAmount),
    [computeTipAmount],
  );

  return useMemo(
    () => ({
      enabled,
      mode,
      value,
      presets: PRESET_PERCENTAGES,
      toggle,
      setMode,
      setValue,
      computeTipAmount,
      computeTotal,
    }),
    [enabled, mode, value, toggle, setValue, computeTipAmount, computeTotal],
  );
}
