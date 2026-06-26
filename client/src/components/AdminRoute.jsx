import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Protège les routes /admin/*
// → /login si non connecté
// → /      si connecté mais pas admin
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin)         return <Navigate to="/"      replace />;

  return children;
};

export default AdminRoute;
