import { useAuth } from '../AuthContext';
import { Navigate } from 'react-router-dom';

export function Dashboard() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!profile) {
    // If no profile exists, they might need to be set up by an admin or use the installer
    return <Navigate to="/installer" replace />;
  }

  // Redirect based on role
  switch (profile.role) {
    case 'admin':
      return <Navigate to="/admin" replace />;
    case 'employee':
      return <Navigate to="/employee" replace />;
    case 'client':
      return <Navigate to="/client" replace />;
    default:
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#020617] text-white">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Role Not Assigned</h1>
            <p className="text-gray-400">Please contact your administrator to assign a role to your account.</p>
          </div>
        </div>
      );
  }
}
