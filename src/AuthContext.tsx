import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

interface AuthContextType {
  user: User | null;
  profile: any | null;
  tenants: any[];
  activeTenant: any | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
  switchTenant: (tenantId: string) => Promise<void>;
  resetInactivityTimer: () => void;
  isAuthReady: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [activeTenant, setActiveTenant] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [inactivityTimer, setInactivityTimer] = useState<NodeJS.Timeout | null>(null);

  const resetInactivityTimer = () => {
    if (inactivityTimer) clearTimeout(inactivityTimer);
    if (user) {
      const timer = setTimeout(() => {
        console.log("Auto-logout due to inactivity");
        logout();
      }, 5 * 60 * 1000); // 5 minutes
      setInactivityTimer(timer);
    }
  };

  useEffect(() => {
    if (user) {
      resetInactivityTimer();
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
      events.forEach(event => window.addEventListener(event, resetInactivityTimer));
      return () => {
        events.forEach(event => window.removeEventListener(event, resetInactivityTimer));
        if (inactivityTimer) clearTimeout(inactivityTimer);
      };
    }
  }, [user]);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (authUser) {
        setLoading(true);
        // Set up real-time listener for user profile
        const profilePath = `users/${authUser.uid}`;
        unsubscribeProfile = onSnapshot(doc(db, 'users', authUser.uid), async (docSnap) => {
          try {
            if (docSnap.exists()) {
              const userData = docSnap.data();
              setProfile(userData);
              
              // Fetch tenants user belongs to
              const tenantIds = userData.tenantIds || [userData.tenantId];
              const tenantPromises = tenantIds.map((id: string) => {
                const tenantPath = `tenants/${id}`;
                return getDoc(doc(db, 'tenants', id)).catch(err => {
                  handleFirestoreError(err, OperationType.GET, tenantPath);
                  return null;
                });
              });
              
              const tenantSnaps = await Promise.all(tenantPromises);
              const tenantList = tenantSnaps
                .filter((s): s is any => s !== null && s.exists())
                .map(s => ({ id: s.id, ...s.data() }));
              
              setTenants(tenantList);
              
              // Set active tenant from profile or first in list
              const initialTenant = tenantList.find(t => t.id === userData.activeTenantId) || tenantList[0];
              setActiveTenant(initialTenant || null);
            } else {
              // Initial user creation logic if needed
              setProfile(null);
              setTenants([]);
              setActiveTenant(null);
            }
            setLoading(false);
            setIsAuthReady(true);
          } catch (err) {
            handleFirestoreError(err, OperationType.GET, profilePath);
            setLoading(false);
          }
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, profilePath);
          setLoading(false);
          setIsAuthReady(true);
        });
      } else {
        if (unsubscribeProfile) unsubscribeProfile();
        setProfile(null);
        setTenants([]);
        setActiveTenant(null);
        setLoading(false);
        setIsAuthReady(true);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const signIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      // Re-throw to let pages handle it (e.g. popup closed)
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const switchTenant = async (tenantId: string) => {
    if (!user) return;
    const profilePath = `users/${user.uid}`;
    try {
      const tenant = tenants.find(t => t.id === tenantId);
      if (tenant) {
        setActiveTenant(tenant);
        // Persist active tenant choice
        await setDoc(doc(db, 'users', user.uid), { activeTenantId: tenantId }, { merge: true });
        // Log the switch
        await logAction('tenant_switch', { tenantId, tenantName: tenant.name });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, profilePath);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      tenants, 
      activeTenant, 
      loading, 
      signIn, 
      logout, 
      switchTenant,
      resetInactivityTimer,
      isAuthReady 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// Helper for audit logging (will be properly implemented in a separate utility)
async function logAction(action: string, metadata: any) {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await setDoc(doc(db, 'audit_logs', `${Date.now()}_${user.uid}`), {
      userId: user.uid,
      userEmail: user.email,
      action,
      metadata,
      timestamp: serverTimestamp()
    });
  } catch (e) {
    console.error("Audit log failed:", e);
  }
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
