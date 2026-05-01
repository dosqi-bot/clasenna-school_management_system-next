export function hasPermission(permission: string): boolean {
  try {
    const userData = JSON.parse(localStorage.getItem("user_data") || "{}") as {
      role?: { permissions?: Array<{ model?: string; action?: string }> };
    };
    const [model, action] = permission.split(":");
    return (
      Array.isArray(userData?.role?.permissions) &&
      userData.role.permissions.some(
        (perm) => perm.model === model && perm.action === action
      )
    );
  } catch {
    return false;
  }
}
