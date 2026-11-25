export function getUserInitials(name: string | null | undefined) {
  const parts = (name ?? "utilisateur").trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const second = parts.length > 1 ? parts[parts.length - 1][0] : (parts[0]?.[1] ?? "");
  return `${first}${second}`.toUpperCase();
}
