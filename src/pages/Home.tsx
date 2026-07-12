import { Link } from "react-router-dom";
import { WalletConnector } from "../components/WalletConnector";
import { useWallet } from "../hooks/useWallet";

export function Home() {
  const { connected } = useWallet();

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl">
        Micro-escrow payments for freelance work, settled on Stellar.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-slate-600 dark:text-slate-400">
        Tasco lets clients fund tasks with trust-minimized escrow and lets freelancers get paid the
        moment work is approved — in XLM or USDC, with sub-cent fees.
      </p>

      <div className="mt-8 flex items-center gap-3">
        {connected ? (
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-600"
          >
            Go to Dashboard
          </Link>
        ) : (
          <WalletConnector />
        )}
      </div>

      <dl className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
        {[
          ["3-5s", "Settlement finality"],
          ["<$0.01", "Typical network fee"],
          ["XLM / USDC", "Supported assets"],
        ].map(([value, label]) => (
          <div key={label}>
            <dt className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{value}</dt>
            <dd className="text-sm text-slate-500 dark:text-slate-400">{label}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
