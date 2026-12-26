import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedAction({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const guard = (event) => {
    if (!user) {
      event?.preventDefault?.();
      navigate('/login', { state: { protectedAction: true } });
      return false;
    }
    return true;
  };
  return typeof children === 'function' ? children({ user, guard }) : null;
}
