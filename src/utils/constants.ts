import type { Asset, TaskStatus } from "../types";

export const STELLAR_NETWORK = import.meta.env.VITE_STELLAR_NETWORK ?? "testnet";
export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:4000";
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS ?? "";

export const SUPPORTED_ASSETS: Asset[] = ["XLM", "USDC"];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  submitted: "Submitted",
  approved: "Approved",
  paid: "Paid",
};

export const TASK_STATUS_ORDER: TaskStatus[] = [
  "open",
  "in_progress",
  "submitted",
  "approved",
  "paid",
];

export const NETWORK_PASSPHRASES: Record<string, string> = {
  testnet: "Test SDF Network ; September 2015",
  public: "Public Global Stellar Network ; September 2015",
};
