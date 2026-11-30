export async function submitToGoogleForm(
  formUrl: string,
  fields: Record<string, string>
): Promise<{ success: boolean; error?: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const params = new URLSearchParams(fields);
    const response = await fetch(`${formUrl}/formResponse`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      redirect: "manual",
      signal: controller.signal,
    });
    if (response.status >= 200 && response.status < 400) {
      return { success: true };
    }
    return {
      success: false,
      error: `Google Form responded ${response.status}`,
    };
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { success: false, error: "Google Form timed out" };
    }
    const message =
      err instanceof Error ? err.message : "Unknown submission error";
    return { success: false, error: message };
  } finally {
    clearTimeout(timeoutId);
  }
}
