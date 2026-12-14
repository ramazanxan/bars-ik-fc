import type { Access, FieldAccess } from "payload";

export type Role = "admin" | "editor";

type WithRole = { role?: Role | null } | null | undefined;

const hasRole = (user: WithRole, roles: Role[]): boolean =>
  Boolean(user?.role && roles.includes(user.role));

export const isAdmin: Access = ({ req }) => hasRole(req.user as WithRole, ["admin"]);
export const isStaff: Access = ({ req }) => hasRole(req.user as WithRole, ["admin", "editor"]);
export const isAdminField: FieldAccess = ({ req }) => hasRole(req.user as WithRole, ["admin"]);
export const anyone: Access = () => true;

/** Public sees published docs only; staff sees drafts too. */
export const publishedOrStaff: Access = ({ req }) => {
  if (hasRole(req.user as WithRole, ["admin", "editor"])) return true;
  return { _status: { equals: "published" } };
};

/** Admins manage every user; others may read and update only themselves. */
export const adminOrSelf: Access = ({ req }) => {
  const user = req.user as (WithRole & { id?: number | string }) | null;
  if (hasRole(user, ["admin"])) return true;
  if (user?.id !== undefined) return { id: { equals: user.id } };
  return false;
};
