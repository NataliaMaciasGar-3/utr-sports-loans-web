import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { homePath } from "./utils/roles";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Inventory from "./pages/Inventory";
import Loans from "./pages/Loans";
import AdminInventoryPage from "./pages/AdminInventoryPage";
import AdminReturnsPage from "./pages/AdminReturnsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import Forbidden from "./pages/Forbidden";
import NotFound from "./pages/NotFound";

// "/" lleva a la pantalla de inicio de cada rol
const HomeRedirect = () => {
  const { user } = useAuth();
  return <Navigate to={homePath(user)} replace />;
};

function App() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Requieren sesión */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/forbidden" element={<Forbidden />} />

          {/* Solo alumnos (USER): el admin se redirige a su panel */}
          <Route element={<ProtectedRoute role="USER" redirectTo="/admin" />}>
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/loans" element={<Loans />} />
          </Route>

          {/* Solo ADMIN: el alumno ve la pantalla 403 */}
          <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route path="/admin" element={<Navigate to="/admin/inventory" replace />} />
            <Route path="/admin/inventory" element={<AdminInventoryPage />} />
            <Route path="/admin/returns" element={<AdminReturnsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;