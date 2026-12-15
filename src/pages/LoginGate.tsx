import { AuthProvider } from '../contexts/AuthContext';
import Login from './Login';

export default function LoginGate() {
  return (
    <AuthProvider>
      <Login />
    </AuthProvider>
  );
}
