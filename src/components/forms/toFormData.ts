/** Parsed form values → FormData for a Server Action (booleans become 'on' / ''). */
export function toFormData(values: Record<string, unknown>, extra: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null) continue;
    fd.set(key, typeof value === 'boolean' ? (value ? 'on' : '') : String(value));
  }
  for (const [key, value] of Object.entries(extra)) fd.set(key, value);
  return fd;
}
