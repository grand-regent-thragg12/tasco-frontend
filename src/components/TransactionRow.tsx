import type { TascoTransaction } from "../types";
import { formatAmount, formatDateTime } from "../utils/format";
import { Badge } from "./Badge";
import { STELLAR_NETWORK } from "../utils/constants";

const KIND_LABELS: Record<TascoTransaction["kind"], string> = {
  deposit: "Deposit",
  release: "Release",
  withdraw: "Withdrawal",
};

const STATE_TONE: Record<TascoTransaction["state"], "neutral" | "success" | "warning" | "danger" | "info"> = {
  building: "neutral",
  awaiting_signature: "warning",
  submitted: "info",
  confirmed: "success",
  failed: "danger",
};

function explorerUrl(hash: string): string {
  const base = STELLAR_NETWORK === "public" ? "https://stellar.expert/explorer/public" : "https://stellar.expert/explorer/testnet";
  return `${base}/tx/${hash}`;
}

export function TransactionRow({ transaction }: { transaction: TascoTransaction }) {
  return (
    <tr className="border-b border-slate-100 text-sm dark:border-slate-800">
      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
        {KIND_LABELS[transaction.kind]}
      </td>
      <td className="py-3 pr-4">{formatAmount(transaction.amount, transaction.asset)}</td>
      <td className="py-3 pr-4">
        <Badge tone={STATE_TONE[transaction.state]}>{transaction.state.replace("_", " ")}</Badge>
      </td>
      <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">
        {formatDateTime(transaction.createdAt)}
      </td>
      <td className="py-3 text-right">
        {transaction.hash ? (
          <a
            href={explorerUrl(transaction.hash)}
            target="_blank"
            rel="noreferrer"
            className="text-brand-500 hover:underline"
          >
            View
          </a>
        ) : (
          <span className="text-slate-400">—</span>
        )}
      </td>
    </tr>
  );
}
