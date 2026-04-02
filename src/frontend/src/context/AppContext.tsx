import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { UserRole } from "../backend";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface AppContextValue {
  isAdmin: boolean;
  isApproved: boolean;
  userRole: UserRole | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  refreshUserState: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  isAdmin: false,
  isApproved: false,
  userRole: null,
  isLoggedIn: false,
  isLoading: false,
  refreshUserState: async () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const { identity } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isLoggedIn = !!identity && !identity.getPrincipal().isAnonymous();

  const refreshUserState = useCallback(async () => {
    if (!actor || !isLoggedIn) {
      setIsAdmin(false);
      setIsApproved(false);
      setUserRole(null);
      return;
    }
    setIsLoading(true);
    try {
      const [admin, approved, role] = await Promise.all([
        actor.isCallerAdmin(),
        actor.isCallerApproved(),
        actor.getCallerUserRole(),
      ]);
      setIsAdmin(admin);
      setIsApproved(approved);
      setUserRole(role);
    } catch {
      // silently fail
    } finally {
      setIsLoading(false);
    }
  }, [actor, isLoggedIn]);

  useEffect(() => {
    if (!isFetching) {
      refreshUserState();
    }
  }, [isFetching, refreshUserState]);

  return (
    <AppContext.Provider
      value={{
        isAdmin,
        isApproved,
        userRole,
        isLoggedIn,
        isLoading,
        refreshUserState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
