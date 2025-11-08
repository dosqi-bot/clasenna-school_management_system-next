export function hasPermission(permission: string): boolean {
  try {
    const userData = JSON.parse(localStorage.getItem("user_data") || "{}");
    const [model, action] = permission.split(":");
    return (
      Array.isArray(userData?.role?.permissions) &&
      userData.role.permissions.some(
        (perm: any) => perm.model === model && perm.action === action
      )
    );
  } catch {
    return false;
  }
}
