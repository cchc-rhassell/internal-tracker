export type Role = "ADMIN" | "EDITOR" | "VIEWER";

const roleRank: Record<Role, number> = {
  VIEWER: 1,
  EDITOR: 2,
  ADMIN: 3
};

export function hasRole(role: Role | undefined, minimum: Role) {
  if (!role) return false;
  return roleRank[role] >= roleRank[minimum];
}

export function canEdit(role: Role | undefined) {
  return hasRole(role, "EDITOR");
}

export function canAdmin(role: Role | undefined) {
  return hasRole(role, "ADMIN");
}
