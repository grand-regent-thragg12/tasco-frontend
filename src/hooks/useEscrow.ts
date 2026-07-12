import { useCallback, useState } from "react";
import {
  Contract,
  nativeToScVal,
  TransactionBuilder,
  BASE_FEE,
} from "@stellar/stellar-sdk";
import { useWallet } from "./useWallet";
import { CONTRACT_ADDRESS, STELLAR_NETWORK } from "../utils/constants";
import { getNetworkPassphrase, getServer, amountToStroops } from "../utils/stellar";
import { validateContractAddress } from "../utils/validation";
import type { Asset, TransactionState } from "../types";

export type EscrowAction = "deposit" | "release" | "withdraw";

interface EscrowParams {
  taskId: string;
  asset: Asset;
  amount: string;
  counterpartAddress?: string;
  tipAmount?: string;
}

export function useEscrow() {
  const { publicKey, signTransaction } = useWallet();
  const [state, setState] = useState<TransactionState>("building");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runEscrowAction = useCallback(
    async (action: EscrowAction, params: EscrowParams) => {
      setError(null);
      setState("building");
      setTxHash(null);

      if (!publicKey) {
        const message = "Connect a wallet before performing an escrow action.";
        setState("failed");
        setError(message);
        throw new Error(message);
      }

      const { valid, error: contractError } = validateContractAddress(CONTRACT_ADDRESS);
      if (!valid) {
        const message = contractError ?? "Invalid escrow contract address.";
        setState("failed");
        setError(message);
        throw new Error(message);
      }

      try {
        const server = getServer(STELLAR_NETWORK);
        const account = await server.getAccount(publicKey);
        const contract = new Contract(CONTRACT_ADDRESS);

        const totalAmount =
          action === "release" && params.tipAmount
            ? (Number(params.amount) + Number(params.tipAmount)).toString()
            : params.amount;

        const operation = contract.call(
          action,
          nativeToScVal(params.taskId, { type: "string" }),
          nativeToScVal(publicKey, { type: "address" }),
          nativeToScVal(amountToStroops(totalAmount), { type: "i128" }),
        );

        const builtTx = new TransactionBuilder(account, {
          fee: BASE_FEE,
          networkPassphrase: getNetworkPassphrase(STELLAR_NETWORK),
        })
          .addOperation(operation)
          .setTimeout(60)
          .build();

        const preparedTx = await server.prepareTransaction(builtTx);

        setState("awaiting_signature");
        const signedXdr = await signTransaction(preparedTx.toXDR());

        setState("submitted");
        const submission = await server.sendTransaction(
          TransactionBuilder.fromXDR(signedXdr, getNetworkPassphrase(STELLAR_NETWORK)),
        );
        setTxHash(submission.hash);

        const MAX_POLL_ATTEMPTS = 20;
        let confirmed = await server.getTransaction(submission.hash);
        let attempts = 0;
        while (confirmed.status === "NOT_FOUND" && attempts < MAX_POLL_ATTEMPTS) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          confirmed = await server.getTransaction(submission.hash);
          attempts += 1;
        }

        if (confirmed.status === "NOT_FOUND") {
          throw new Error(
            `Transaction ${action} was submitted (hash ${submission.hash}) but confirmation timed out. Check the explorer before retrying.`,
          );
        }

        if (confirmed.status !== "SUCCESS") {
          throw new Error(`Transaction ${action} did not succeed on-chain.`);
        }

        setState("confirmed");
        return submission.hash;
      } catch (err) {
        setState("failed");
        const message = err instanceof Error ? err.message : "Escrow transaction failed.";
        setError(message);
        throw err;
      }
    },
    [publicKey, signTransaction],
  );

  const deposit = useCallback(
    (params: EscrowParams) => runEscrowAction("deposit", params),
    [runEscrowAction],
  );
  const release = useCallback(
    (params: EscrowParams) => runEscrowAction("release", params),
    [runEscrowAction],
  );
  const withdraw = useCallback(
    (params: EscrowParams) => runEscrowAction("withdraw", params),
    [runEscrowAction],
  );

  return { deposit, release, withdraw, state, txHash, error };
}
