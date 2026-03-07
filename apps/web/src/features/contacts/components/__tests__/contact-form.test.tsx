import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ContactForm } from "../contact-form";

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

describe("ContactForm", () => {
  const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    onSubmit: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all form fields", () => {
    render(<ContactForm {...defaultProps} />, { wrapper: createWrapper() });

    expect(screen.getByLabelText("First name")).toBeInTheDocument();
    expect(screen.getByLabelText("Last name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Phone")).toBeInTheDocument();
    expect(screen.getByLabelText("Title")).toBeInTheDocument();
  });

  it("shows 'New Contact' title in create mode", () => {
    render(<ContactForm {...defaultProps} mode="create" />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("New Contact")).toBeInTheDocument();
    expect(screen.getByText("Create Contact")).toBeInTheDocument();
  });

  it("shows 'Edit Contact' title in edit mode", () => {
    render(<ContactForm {...defaultProps} mode="edit" />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("Edit Contact")).toBeInTheDocument();
    expect(screen.getByText("Save Changes")).toBeInTheDocument();
  });

  it("shows validation errors for required fields when submitting empty form", async () => {
    const user = userEvent.setup();
    render(<ContactForm {...defaultProps} />, { wrapper: createWrapper() });

    await user.click(screen.getByText("Create Contact"));

    await waitFor(() => {
      const errorMessages = screen.getAllByText(
        (_content: string, element: Element | null) =>
          element?.classList.contains("text-error") ?? false,
      );
      expect(errorMessages.length).toBeGreaterThan(0);
    });

    expect(defaultProps.onSubmit).not.toHaveBeenCalled();
  });

  it("calls onSubmit with correct data on valid submission", async () => {
    const user = userEvent.setup();
    render(<ContactForm {...defaultProps} />, { wrapper: createWrapper() });

    await user.type(screen.getByLabelText("First name"), "John");
    await user.type(screen.getByLabelText("Last name"), "Doe");
    await user.type(screen.getByLabelText("Email"), "john@example.com");
    await user.type(screen.getByLabelText("Phone"), "+49 170 1234567");

    await user.click(screen.getByText("Create Contact"));

    await waitFor(() => {
      expect(defaultProps.onSubmit).toHaveBeenCalledTimes(1);
    });

    const submittedData = defaultProps.onSubmit.mock.calls[0]![0];
    expect(submittedData).toMatchObject({
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      phone: "+49 170 1234567",
    });
  });

  it("renders cancel button", () => {
    render(<ContactForm {...defaultProps} />, { wrapper: createWrapper() });

    expect(screen.getByText("Cancel")).toBeInTheDocument();
  });

  it("shows 'Saving...' text when isSubmitting is true", () => {
    render(<ContactForm {...defaultProps} isSubmitting />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("Saving...")).toBeInTheDocument();
  });

  it("disables submit button when isSubmitting", () => {
    render(<ContactForm {...defaultProps} isSubmitting />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText("Saving...")).toBeDisabled();
  });

  it("renders with defaultValues prefilled", () => {
    render(
      <ContactForm
        {...defaultProps}
        defaultValues={{
          firstName: "Jane",
          lastName: "Smith",
          email: "jane@test.com",
        }}
      />,
      { wrapper: createWrapper() },
    );

    expect(screen.getByLabelText("First name")).toHaveValue("Jane");
    expect(screen.getByLabelText("Last name")).toHaveValue("Smith");
    expect(screen.getByLabelText("Email")).toHaveValue("jane@test.com");
  });

  it("does not render when open is false", () => {
    render(<ContactForm {...defaultProps} open={false} />, {
      wrapper: createWrapper(),
    });

    expect(screen.queryByText("New Contact")).not.toBeInTheDocument();
  });
});
