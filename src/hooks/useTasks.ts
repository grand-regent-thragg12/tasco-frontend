import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Task, TaskStatus } from "../types";
import { BACKEND_URL } from "../utils/constants";

const TASKS_KEY = ["tasks"] as const;

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const message =
      (body && typeof body === "object" && "message" in body && String(body.message)) ||
      `Request to ${path} failed with status ${res.status}`;
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  asset: Task["asset"];
  amount: string;
  deadline: string;
  clientAddress: string;
}

export function useTasks() {
  const queryClient = useQueryClient();

  const tasks = useQuery({
    queryKey: TASKS_KEY,
    queryFn: () => fetchJson<Task[]>("/tasks"),
  });

  const createTask = useMutation({
    mutationFn: (input: CreateTaskInput) =>
      fetchJson<Task>("/tasks", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });

  const updateTaskStatus = useMutation({
    mutationFn: ({
      taskId,
      status,
      tipAmount,
    }: {
      taskId: string;
      status: TaskStatus;
      tipAmount?: string;
    }) =>
      fetchJson<Task>(`/tasks/${taskId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, ...(tipAmount ? { tipAmount } : {}) }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });

  const acceptTask = useMutation({
    mutationFn: ({ taskId, freelancerAddress }: { taskId: string; freelancerAddress: string }) =>
      fetchJson<Task>(`/tasks/${taskId}/accept`, {
        method: "PATCH",
        body: JSON.stringify({ freelancerAddress, status: "in_progress" }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });

  return { tasks, createTask, updateTaskStatus, acceptTask };
}

export function useTask(taskId: string | undefined) {
  return useQuery({
    queryKey: [...TASKS_KEY, taskId],
    queryFn: () => fetchJson<Task>(`/tasks/${taskId}`),
    enabled: Boolean(taskId),
  });
}
