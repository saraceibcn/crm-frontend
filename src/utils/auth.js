// utils/auth.js
export function getUserRole() {
    const token = localStorage.getItem("token");
    if (!token) return null;

    try {
        return JSON.parse(atob(token.split(".")[1])).rol;
    } catch {
        return null;
    }
}
