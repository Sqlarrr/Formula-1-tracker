import { useEffect, useState } from "react";

type Settled<T> =
  | { data: T; status: "success" }
  | { message: string; status: "error" };

export function useApiResource<T>(path: string) {
  const [attempt, setAttempt] = useState(0);
  const [request, setRequest] = useState<{
    path: string;
    attempt: number;
    result: Settled<T>;
  }>();

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(path, { signal: controller.signal });
        if (!response.ok) {
          const body: unknown = await response.json().catch(() => null);
          const message = body && typeof body === "object" && "error" in body
            && typeof body.error === "string"
            ? body.error
            : "Race data is temporarily unavailable.";
          throw new Error(message);
        }

        const data = await response.json() as T;
        if (!controller.signal.aborted) {
          setRequest({ path, attempt, result: { data, status: "success" } });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          const message = error instanceof TypeError
            ? "Could not reach the race data service."
            : error instanceof SyntaxError
              ? "The race data service returned an unreadable response."
              : error instanceof Error ? error.message : "Could not load race data.";
          setRequest({ path, attempt, result: { message, status: "error" } });
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [path, attempt]);

  const result = request?.path === path && request.attempt === attempt
    ? request.result
    : { status: "loading" as const };

  return { result, retry: () => setAttempt((previous) => previous + 1) };
}
