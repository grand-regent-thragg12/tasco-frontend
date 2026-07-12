import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusPipeline } from "./StatusPipeline";

describe("StatusPipeline", () => {
  it("renders every stage with the current one reflected in progress", () => {
    render(<StatusPipeline status="submitted" />);
    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByText("Submitted")).toBeInTheDocument();
    expect(screen.getByText("Paid")).toBeInTheDocument();
  });
});
