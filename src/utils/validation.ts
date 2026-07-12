import { StrKey } from "@stellar/stellar-sdk";

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateTaskTitle(title: string): ValidationResult {
  if (!title.trim()) return { valid: false, error: "Title is required." };
  if (title.length > 120) {
    return { valid: false, error: "Title must be 120 characters or fewer." };
  }
  return { valid: true };
}

export function validateTaskDescription(description: string): ValidationResult {
  if (!description.trim()) {
    return { valid: false, error: "Description is required." };
  }
  if (description.length > 4000) {
    return { valid: false, error: "Description must be 4000 characters or fewer." };
  }
  return { valid: true };
}

export function validateAmount(amount: string): ValidationResult {
  const value = Number(amount);
  if (!amount.trim() || Number.isNaN(value)) {
    return { valid: false, error: "Enter a valid amount." };
  }
  if (value <= 0) {
    return { valid: false, error: "Amount must be greater than zero." };
  }
  return { valid: true };
}

export function validateDeadline(deadline: string): ValidationResult {
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) {
    return { valid: false, error: "Enter a valid deadline." };
  }
  if (date.getTime() <= Date.now()) {
    return { valid: false, error: "Deadline must be in the future." };
  }
  return { valid: true };
}

export function validateStellarAddress(address: string): ValidationResult {
  const isValid =
    StrKey.isValidEd25519PublicKey(address) || StrKey.isValidMed25519PublicKey(address);
  if (!isValid) {
    return { valid: false, error: "Enter a valid Stellar public key." };
  }
  return { valid: true };
}

export function validateContractAddress(contractId: string): ValidationResult {
  if (!StrKey.isValidContract(contractId)) {
    return { valid: false, error: "Enter a valid Soroban contract address." };
  }
  return { valid: true };
}
