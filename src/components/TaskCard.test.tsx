import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { TaskCard } from "./TaskCard";
import type { Task } from "../types";

const task: Task = {
  id: "task-1",
  title: "Design a landing page hero",
  description: "Create a responsive hero section for the marketing site.",
  asset: "XLM",
  amount: "150",
  status: "open",
  clientAddress: "GABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
  deadline: new Date(Date.now() + 86_400_000).toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function renderTaskCard(overrides: Partial<Task> = {}) {
  return render(
    <MemoryRouter>
      <TaskCard task={{ ...task, ...overrides }} />
    </MemoryRouter>,
  );
}

describe("TaskCard", () => {
  it("renders the task title, status, and amount", () => {
    renderTaskCard();
    expect(screen.getByText("Design a landing page hero")).toBeInTheDocument();
    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByText("150 XLM")).toBeInTheDocument();
  });

  it("links to the task detail page", () => {
    renderTaskCard();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/tasks/task-1");
  });

  it("shows the freelancer address when assigned", () => {
    renderTaskCard({ freelancerAddress: "GZYXWVUTSRQPONMLKJIHGFEDCBA765432" });
    expect(screen.getByText(/Freelancer:/)).toBeInTheDocument();
  });
});
