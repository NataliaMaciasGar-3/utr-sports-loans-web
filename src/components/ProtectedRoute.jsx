import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Sin sesión -> /login. Con "role" y rol distinto -> redirectTo, o /forbidden si no se indica
const ProtectedRoute = ({ role, redirectTo }) => {
    const { user, loading } = useAuth();

    if (loading) return <p>Cargando...</p>;
    if (!user) return <Navigate to="/login" replace />;
    if (role && user.rol !== role) return <Navigate to={redirectTo ?? "/forbidden"} replace />;

    return <Outlet />;
}

export default ProtectedRoute;