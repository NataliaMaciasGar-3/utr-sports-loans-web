export const homePath = (user) => {
    if (!user) return "/login";
    return user.rol === "ADMIN" ? "/admin/inventory" : "/inventory";
};