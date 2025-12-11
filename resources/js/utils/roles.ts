export const Roles = {
    ADMIN: 1,
    MANAGER: 2,
    USER: 3,
};

export const isAdmin = (role_id: number) => role_id === Roles.ADMIN;
export const isManager = (role_id: number) => role_id === Roles.MANAGER;
export const isPrivileged = (role_id: number) =>
    role_id === Roles.ADMIN || role_id === Roles.MANAGER;
