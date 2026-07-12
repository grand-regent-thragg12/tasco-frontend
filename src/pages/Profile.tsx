import { useQuery } from "@tanstack/react-query";
import { useWallet } from "../hooks/useWallet";
import { useTasks } from "../hooks/useTasks";
import { EarningsDashboard } from "../components/EarningsDashboard";
import { CurrencyToggle } from "../components/CurrencyToggle";
import { TransactionRow } from "../components/TransactionRow";
import { WalletConnector } from "../components/WalletConnector";
import { BACKEND_URL } from "../utils/constants";
import type { Asset, TascoTransaction } from "../types";
import { useMemo, useState } from "react";

async function fetchTransactions(publicKey: string): Promise<TascoTransaction[]> {
  const res = await fetch(`${BACKEND_URL}/wallets/${publicKey}/transactions`);
  if (!res.ok) throw new Error("Failed to load transaction history.");
  return res.json();
}

export function Profile() {
  const { publicKey, connected, network } = useWallet();
  const { tasks } = useTasks();
  const [asset, setAsset] = useState<Asset>("XLM");

  const ownedTasks = useMemo(
    () =>
      (tasks.data ?? []).filter(
        (task) => task.clientAddress === publicKey || task.freelancerAddress === publicKey,
      ),
    [tasks.data, publicKey],
  );

  const transactions = useQuery({
    queryKey: ["transactions", publicKey],
    queryFn: () => fetchTransactions(publicKey as string),
    enabled: Boolean(publicKey),
  });

  if (!connected) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="mb-4 text-slate-600 dark:text-slate-400">
          Connect your Stellar wallet to view your profile.
        </p>
        <WalletConnector />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Profile</h1>
          <p className="mt-1 font-mono text-sm text-slate-500 dark:text-slate-400">{publicKey}</p>
          <p className="text-xs uppercase tracking-wide text-slate-400">{network}</p>
        </div>
        <CurrencyToggle value={asset} onChange={setAsset} />
      </div>

      <EarningsDashboard tasks={ownedTasks} asset={asset} />

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Transaction History
        </h2>
        {transactions.isLoading && <p className="text-sm text-slate-500">Loading transactions…</p>}
        {transactions.isError && (
          <p className="text-sm text-red-500">Could not load transaction history.</p>
        )}
        {transactions.data && transactions.data.length > 0 && (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-slate-800">
                <th className="pb-2 font-medium">Type</th>
                <th className="pb-2 font-medium">Amount</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Date</th>
                <th className="pb-2 text-right font-medium">Explorer</th>
              </tr>
            </thead>
            <tbody>
              {transactions.data.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </tbody>
          </table>
        )}
        {transactions.data && transactions.data.length === 0 && (
          <p className="text-sm text-slate-500 dark:text-slate-400">No transactions yet.</p>
        )}
      </div>
    </div>
  );
}
