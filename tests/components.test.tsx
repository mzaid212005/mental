import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import CrisisModal from "@/components/CrisisModal";

describe("CrisisModal Component", () => {
  test("renders nothing when isOpen is false", () => {
    const { container } = render(<CrisisModal isOpen={false} />);
    expect(container.firstChild).toBeNull();
  });

  test("renders emergency contacts when isOpen is true", () => {
    render(<CrisisModal isOpen={true} reason="Critical self-harm risk flagged" />);

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByText("Urgent Safety & Crisis Support")).toBeInTheDocument();
    expect(screen.getByText("Critical self-harm risk flagged")).toBeInTheDocument();

    // Check emergency numbers
    expect(screen.getByText("14416")).toBeInTheDocument();
    expect(screen.getByText("1800-599-0019")).toBeInTheDocument();
    expect(screen.getByText("080-46110007")).toBeInTheDocument();
  });

  test("acknowledgment checkbox enables continue button", () => {
    const handleAck = jest.fn();
    render(<CrisisModal isOpen={true} onAcknowledge={handleAck} />);

    const continueBtn = screen.getByRole("button", { name: /continue to assessment results/i });
    expect(continueBtn).toBeDisabled();

    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);

    expect(continueBtn).not.toBeDisabled();
    fireEvent.click(continueBtn);
    expect(handleAck).toHaveBeenCalledTimes(1);
  });
});
