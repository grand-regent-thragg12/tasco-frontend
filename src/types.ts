export type Asset = "XLM" | "USDC";

export type TaskStatus =
  | "open"
  | "in_progress"
  | "submitted"
  | "approved"
  | "paid";

export interface Task {
  id: string;
  title: string;
  description: string;
  asset: Asset;
  amount: string;
  tipAmount?: string;
  status: TaskStatus;
  clientAddress: string;
  freelancerAddress?: string;
  escrowContractId?: string;
  deadline: string;
  createdAt: string;
  updatedAt: string;
}

export type TransactionKind = "deposit" | "release" | "withdraw";

export type TransactionState =
  | "building"
  | "awaiting_signature"
  | "submitted"
  | "confirmed"
  | "failed";

export interface TascoTransaction {
  id: string;
  taskId: string;
  kind: TransactionKind;
  asset: Asset;
  amount: string;
  hash?: string;
  state: TransactionState;
  createdAt: string;
}

export type UserRole = "client" | "freelancer";
