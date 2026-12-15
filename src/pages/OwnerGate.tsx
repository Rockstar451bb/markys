import { AuthProvider } from '../contexts/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Owner from './Owner';

export default function OwnerGate() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <Owner />
      </ProtectedRoute>
    </AuthProvider>
  );
}
