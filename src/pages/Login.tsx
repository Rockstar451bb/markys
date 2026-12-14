import { useNavigate, useLocation } from 'react-router-dom';
import OwnerLogin from '../components/OwnerLogin';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/owner';

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-16">
      <OwnerLogin onSuccess={() => navigate(from, { replace: true })} />
    </div>
  );
}
