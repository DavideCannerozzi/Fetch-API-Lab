import React, { useEffect, useState } from "react";
import { useApiContext } from "../../hooks/useApiContext";

interface ApiResponse {
  [key: string]: unknown;
}

interface InputApiProps {
  setData: React.Dispatch<React.SetStateAction<ApiResponse | null>>;
  fetchApi: (url: string) => Promise<ApiResponse | null>;
  loading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  controller: React.RefObject<AbortController>;
}

export default function InputApi({
  setData,
  fetchApi,
  loading,
  error,
  setError,
  controller,
}: InputApiProps) {
  const { selectedUrl, setSelectedUrl } = useApiContext();
  const [copyStatus, setCopyStatus] =
    useState<"idle" | "success" | "error">("idle");
  const [fetchStatus, setFetchStatus] = useState("");

  const handleFetch = async () => {
    if (!selectedUrl) return;
    setFetchStatus("");
    const data = await fetchApi(selectedUrl);
    setData(data);
    setFetchStatus(data !== null ? "API response loaded." : "");
  };

  const clearInput = () => {
    setSelectedUrl("");
    setData(null);
    setError(null);
    setFetchStatus("");
    controller?.current.abort();
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(selectedUrl);
      setCopyStatus("success");
    } catch {
      setCopyStatus("error");
    }
  };

  useEffect(() => {
    if (copyStatus !== "success") return;
    const timer = setTimeout(() => {
      setCopyStatus("idle");
    }, 1500);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  return (
    <>
      <div className="flex flex-col md:flex-row justify-center items-center md:items-start mt-8 gap-4 md:gap-0">
        <div className="relative w-full md:w-1/2">
          <label htmlFor="APIURL" className="sr-only">
            API URL
          </label>
          <input
            id="APIURL"
            type="text"
            placeholder="Enter API URL or select a category"
            className="w-full p-3 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedUrl}
            onChange={(e) => setSelectedUrl(e.target.value)}
          />

          <p role="status" className="min-h-6 text-center">
            {copyStatus === "success" && "Copied!"}
            {copyStatus === "error" && "Could not copy the URL."}
          </p>

          <button
            onClick={copyUrl}
            aria-label="copy-url"
            className="absolute right-3 top-6 -translate-y-1/2 cursor-pointer"
            disabled={!selectedUrl}
          >
            📋
          </button>
        </div>

        <div className="flex gap-4 md:ml-8 md:mt-1">
          <button
            className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-2 px-4 border border-blue-500 hover:border-transparent rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleFetch}
            disabled={loading || !selectedUrl}
          >
            {loading ? "Loading..." : "Fetch"}
          </button>
          <button
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={clearInput}
            disabled={!selectedUrl}
          >
            Clear
          </button>
          <p role="status" className="sr-only">
            {fetchStatus}
          </p>
        </div>
      </div>
      <div role="status">
        {error && <p className="mt-12 text-red-600">⚠️ {error}</p>}
      </div>
    </>
  );
}
