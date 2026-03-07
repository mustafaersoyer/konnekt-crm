import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { DealForm } from "../deal-form";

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

describe("DealForm", () => {
  const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    onSubmit: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all form fields", () => {
    render(<DealForm {...defaultProps} />, { wrapper: createWrapper() });

    expect(screen.getByLabelText("Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Value")).toBeInTheDocument();
    expect(screen.getByLabelText("Currency")).toBeInTheDocument();
  });

  it("shows 'New Deal' title in create mode", () => {
    render(<DealForm {...defaultProps} mode="create" />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("New Deal")).toBeInTheDocument();
    expect(screen.getByText("Create Deal")).toBeInTheDocument();
  });

  it("shows 'Edit Deal' title in edit mode", () => {
    render(<DealForm {...defaultProps} mode="edit" />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("Edit Deal")).toBeInTheDocument();
    expect(screen.getByText("Save Changes")).toBeInTheDocument();
  });

  it("shows validation error for missing title", async () => {
    const user = userEvent.setup();
    render(<DealForm {...defaultProps} />, { wrapper: createWrapper() });

    await user.click(screen.getByText("Create Deal"));

    await waitFor(() => {
      const errorMessages = screen.getAllByText(
        (_content: string, element: Element | null) =>
          element?.classList.contains("text-error") ?? false,
      );
      expect(errorMessages.length).toBeGreaterThan(0);
    });

    expect(defaultProps.onSubmit).not.toHaveBeenCalled();
  });

  it("calls onSubmit with deal data on valid submission", async () => {
    const user = userEvent.setup();
    render(<DealForm {...defaultProps} />, { wrapper: createWrapper() });

    await user.type(screen.getByLabelText("Title"), "Enterprise deal");

    await user.click(screen.getByText("Create Deal"));

    await waitFor(() => {
      expect(defaultProps.onSubmit).toHaveBeenCalledTimes(1);
    });

    const submittedData = defaultProps.onSubmit.mock.calls[0]![0];
    expect(submittedData).toMatchObject({
      title: "Enterprise deal",
      currency: "EUR",
    });
  });

  it("defaults currency to EUR", () => {
    render(<DealForm {...defaultProps} />, { wrapper: createWrapper() });

    expect(screen.getByLabelText("Currency")).toHaveValue("EUR");
  });

  it("shows 'Saving...' text when isSubmitting is true", () => {
    render(<DealForm {...defaultProps} isSubmitting />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("Saving...")).toBeInTheDocument();
  });

  it("disables submit button when isSubmitting", () => {
    render(<DealForm {...defaultProps} isSubmitting />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("Saving...")).toBeDisabled();
  });

  it("renders with defaultValues prefilled", () => {
    render(
      <DealForm
        {...defaultProps}
        defaultValues={{ title: "Existing deal", currency: "USD" }}
      />,
      { wrapper: createWrapper() },
    );

    expect(screen.getByLabelText("Title")).toHaveValue("Existing deal");
    expect(screen.getByLabelText("Currency")).toHaveValue("USD");
  });

  it("does not render when open is false", () => {
    render(<DealForm {...defaultProps} open={false} />, {
      wrapper: createWrapper(),
    });

    expect(screen.queryByText("New Deal")).not.toBeInTheDocument();
  });
});
