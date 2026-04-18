export async function submitToGoogleForm(
  formUrl: string,
  fields: Record<string, string>
): Promise<{ success: boolean; error?: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const params = new URLSearchParams(fields);
    await fetch(`${formUrl}/formResponse`, {
      method: "POST",
      body: params,
      mode: "no-cors",
      redirect: "manual",
      signal: controller.signal,
    });
    return { success: true };
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { success: true };
    }
    const message =
      err instanceof Error ? err.message : "Unknown submission error";
    return { success: false, error: message };
  } finally {
    clearTimeout(timeoutId);
  }
}
