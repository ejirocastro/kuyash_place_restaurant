/** Opens the device's share sheet, or copies the link where there isn't one. Resolves to true if copied. */
export async function shareLink(title: string, path: string): Promise<boolean> {
  const url = new URL(path, window.location.origin).toString();
  if (navigator.share) {
    // Rejects when the customer closes the share sheet, which isn't an error
    await navigator.share({ title, url }).catch(() => {});
    return false;
  }
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    window.prompt("Copy this link:", url); // clipboard is blocked on plain http
    return false;
  }
}
