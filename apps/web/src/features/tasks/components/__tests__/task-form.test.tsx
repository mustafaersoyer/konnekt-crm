import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { TaskForm } from "../task-form";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

describe("TaskForm", () => {
  const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    onSubmit: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all form fields", () => {
    render(<TaskForm {...defaultProps} />, { wrapper: createWrapper() });

    expect(screen.getByLabelText("Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Description")).toBeInTheDocument();
    expect(screen.getByLabelText("Priority")).toBeInTheDocument();
    expect(screen.getByLabelText("Due date")).toBeInTheDocument();
  });

  it("shows 'New Task' title in create mode", () => {
    render(<TaskForm {...defaultProps} mode="create" />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("New Task")).toBeInTheDocument();
    expect(screen.getByText("Create Task")).toBeInTheDocument();
  });

  it("shows 'Edit Task' title in edit mode", () => {
    render(<TaskForm {...defaultProps} mode="edit" />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("Edit Task")).toBeInTheDocument();
    expect(screen.getByText("Save Changes")).toBeInTheDocument();
  });

  it("shows validation error for missing title", async () => {
    const user = userEvent.setup();
    render(<TaskForm {...defaultProps} />, { wrapper: createWrapper() });

    await user.click(screen.getByText("Create Task"));

    await waitFor(() => {
      const errorMessages = screen.getAllByText(
        (_content: string, element: Element | null) =>
          element?.classList.contains("text-error") ?? false,
      );
      expect(errorMessages.length).toBeGreaterThan(0);
    });

    expect(defaultProps.onSubmit).not.toHaveBeenCalled();
  });

  it("calls onSubmit with task data on valid submission", async () => {
    const user = userEvent.setup();
    render(<TaskForm {...defaultProps} />, { wrapper: createWrapper() });

    await user.type(screen.getByLabelText("Title"), "Review PR");
    await user.type(
      screen.getByLabelText("Description"),
      "Review the pull request",
    );
    await user.selectOptions(screen.getByLabelText("Priority"), "high");

    await user.click(screen.getByText("Create Task"));

    await waitFor(() => {
      expect(defaultProps.onSubmit).toHaveBeenCalledTimes(1);
    });

    const submittedData = defaultProps.onSubmit.mock.calls[0]![0];
    expect(submittedData).toMatchObject({
      title: "Review PR",
      description: "Review the pull request",
      priority: "high",
    });
  });

  it("renders priority options", () => {
    render(<TaskForm {...defaultProps} />, { wrapper: createWrapper() });

    const prioritySelect = screen.getByLabelText("Priority");
    expect(prioritySelect).toBeInTheDocument();

    const options = prioritySelect.querySelectorAll("option");
    const values = Array.from(options).map((o) => o.value);
    expect(values).toEqual(["low", "medium", "high", "urgent"]);
  });

  it("defaults priority to medium", () => {
    render(<TaskForm {...defaultProps} />, { wrapper: createWrapper() });

    expect(screen.getByLabelText("Priority")).toHaveValue("medium");
  });

  it("shows 'Saving...' text when isSubmitting is true", () => {
    render(<TaskForm {...defaultProps} isSubmitting />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("Saving...")).toBeInTheDocument();
  });

  it("does not render when open is false", () => {
    render(<TaskForm {...defaultProps} open={false} />, {
      wrapper: createWrapper(),
    });

    expect(screen.queryByText("New Task")).not.toBeInTheDocument();
  });
});
