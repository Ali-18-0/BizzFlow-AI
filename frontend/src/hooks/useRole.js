import { useAuth } from './useAuth';
import { hasPermission } from '../utils/rolePermissions';

export function useRole() {
  const { user } = useAuth();
  const role = user?.role || null;
  return {
    role,
    isAdmin: role === 'SYSTEM_ADMIN',
    isOwner: role === 'OWNER',
    can: (feature) => hasPermission(role, feature),
  };
}
