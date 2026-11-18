import { UserRole } from "./role.enum"

const rolesByManager: Record<UserRole, readonly UserRole[]> = {
    [UserRole.OWNER]: [UserRole.ADMIN, UserRole.LAB, UserRole.PRODUCTION],
    [UserRole.ADMIN]: [UserRole.LAB, UserRole.PRODUCTION],
    [UserRole.LAB]: [],
    [UserRole.PRODUCTION]: []
}

export function canManageUserRole(manager: UserRole, target: UserRole): boolean {
    return rolesByManager[manager]?.includes(target) ?? false
}
