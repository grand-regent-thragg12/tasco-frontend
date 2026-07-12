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
    throw new Error(`Request to ${path} failed with status ${res.status}`);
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
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      fetchJson<Task>(`/tasks/${taskId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });

  return { tasks, createTask, updateTaskStatus };
}

export function useTask(taskId: string | undefined) {
  return useQuery({
    queryKey: [...TASKS_KEY, taskId],
    queryFn: () => fetchJson<Task>(`/tasks/${taskId}`),
    enabled: Boolean(taskId),
  });
}
