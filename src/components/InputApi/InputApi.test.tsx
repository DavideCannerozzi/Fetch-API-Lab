import { fireEvent, screen, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import InputApi from "./InputApi";
import userEvent from "@testing-library/user-event";

const mockSetData = vi.fn();
const mockFetchApi = vi.fn();
const mockSetSelectedUrl = vi.fn();
const mockSetError = vi.fn();

vi.mock("../../hooks/useApiContext", () => ({
  useApiContext: () => ({
    selectedUrl: "https://fake-api.com",
    setSelectedUrl: mockSetSelectedUrl,
  }),
}));

describe("Test InputApi component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should call setSelectedUrl when input value changes", () => {
    render(
      <InputApi
        setData={mockSetData}
        fetchApi={mockFetchApi}
        loading={false}
        error={null}
        setError={mockSetError}
        controller={{ current: new AbortController() }}
      />,
    );
    const input = screen.getByPlaceholderText(
      "Enter API URL or select a category",
    );
    fireEvent.change(input, { target: { value: "test" } });
    expect(mockSetSelectedUrl).toHaveBeenCalledWith("test");
  });
  it("First button should call fetchApi on click", async () => {
    mockFetchApi.mockResolvedValue({ test: "data" });
    render(
      <InputApi
        setData={mockSetData}
        fetchApi={mockFetchApi}
        loading={false}
        error={null}
        setError={mockSetError}
        controller={{ current: new AbortController() }}
      />,
    );
    const fetchButton = screen.getByText("Fetch");
    fireEvent.click(fetchButton);
    expect(mockFetchApi).toHaveBeenCalledWith("https://fake-api.com");
    await waitFor(() => {
      expect(mockSetData).toHaveBeenCalledWith({ test: "data" });
    });
  });
  it("should report a failed copy and confirm a successful retry", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockRejectedValueOnce(new DOMException("Clipboard denied", "NotAllowedError"));

    render(
      <InputApi
        setData={mockSetData}
        fetchApi={mockFetchApi}
        loading={false}
        error={null}
        setError={mockSetError}
        controller={{ current: new AbortController() }}
      />,
    );
    const copyButton = screen.getByRole("button", { name: "copy-url" });
    expect(screen.queryByText("Could not copy the URL.")).not.toBeInTheDocument();

    try {
      await user.click(copyButton);
      const status = await screen.findByText("Could not copy the URL.");
      expect(status).toHaveAttribute("role", "status");

      await user.click(copyButton);
      expect(status).toHaveTextContent("Copied!");
      expect(await navigator.clipboard.readText()).toBe("https://fake-api.com");
    } finally {
      writeText.mockRestore();
    }
  });
});
