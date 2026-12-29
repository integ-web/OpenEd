import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ClerkProvider, useUser, useAuth as useClerkAuth, useSignIn, useSignUp } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { CapstoneProvider } from "../features/capstone/CapstoneContext";

export type OpenEdRole = "learner" | "educator" | "opened_team";

export type AuthUser = {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
  };
};

export type OpenEdProfile = {
  id: string;
  email: string;
  full_name: string;
  role: OpenEdRole;
};

type AuthContextValue = {
  user: AuthUser | null;
  profile: OpenEdProfile | null;
  role: OpenEdRole;
  loading: boolean;
  isAuthenticated: boolean;
  isMockAuth: boolean;
  canUseDevRoleSwitcher: boolean;
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setRole: (role: OpenEdRole) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function makeMockUser(email: string, fullName: string): AuthUser {
  return {
    id: "local-dev-user",
    email,
    user_metadata: { full_name: fullName },
  };
}

function readMockUsers(): OpenEdProfile[] {
  const saved = localStorage.getItem("opened.mockUsers");
  if (!saved) return [];
  try {
    return JSON.parse(saved) as OpenEdProfile[];
  } catch {
    return [];
  }
}

function saveMockUser(profile: OpenEdProfile) {
  const users = readMockUsers();
  const index = users.findIndex((u) => u.email.toLowerCase() === profile.email.toLowerCase());
  if (index >= 0) {
    users[index] = profile;
  } else {
    users.push(profile);
  }
  localStorage.setItem("opened.mockUsers", JSON.stringify(users));
}

function readMockProfile(): OpenEdProfile | null {
  const saved = localStorage.getItem("opened.mockProfile");
  if (!saved) return null;
  try {
    return JSON.parse(saved) as OpenEdProfile;
  } catch {
    return null;
  }
}

function writeMockProfile(profile: OpenEdProfile) {
  localStorage.setItem("opened.mockProfile", JSON.stringify(profile));
  localStorage.setItem("opened.role", profile.role);
}

function LocalAuthProviders({ children }: PropsWithChildren) {
  const canUseDevRoleSwitcher = import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEV_ROLE_SWITCHER === "true";
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<OpenEdProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const mockProfile = readMockProfile();
    if (mockProfile) {
      setUser(makeMockUser(mockProfile.email, mockProfile.full_name));
      setProfile(mockProfile);
    }
    setLoading(false);
  }, []);

  const signUp = useCallback(async (email: string, _password: string, fullName = "OpenEd learner") => {
    const nextProfile: OpenEdProfile = {
      id: "local-dev-user",
      email,
      full_name: fullName,
      role: "learner",
    };
    saveMockUser(nextProfile);
    writeMockProfile(nextProfile);
    setUser(makeMockUser(email, fullName));
    setProfile(nextProfile);
  }, []);

  const signIn = useCallback(async (email: string, _password: string) => {
    const users = readMockUsers();
    let nextProfile = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!nextProfile) {
      nextProfile = {
        id: "local-dev-user",
        email,
        full_name: email.split("@")[0],
        role: "learner",
      };
      saveMockUser(nextProfile);
    }
    writeMockProfile(nextProfile);
    setUser(makeMockUser(email, nextProfile.full_name));
    setProfile(nextProfile);
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem("opened.mockProfile");
    setUser(null);
    setProfile(null);
  }, []);

  const setRole = useCallback(
    (role: OpenEdRole) => {
      if (!canUseDevRoleSwitcher || !profile) return;
      const nextProfile = { ...profile, role };
      saveMockUser(nextProfile);
      writeMockProfile(nextProfile);
      setProfile(nextProfile);
    },
    [canUseDevRoleSwitcher, profile],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      role: profile?.role ?? "learner",
      loading,
      isAuthenticated: Boolean(user),
      isMockAuth: true,
      canUseDevRoleSwitcher,
      signUp,
      signIn,
      signOut,
      setRole,
    }),
    [canUseDevRoleSwitcher, loading, profile, setRole, signIn, signOut, signUp, user],
  );

  return (
    <AuthContext.Provider value={value}>
      <CapstoneProvider>{children}</CapstoneProvider>
    </AuthContext.Provider>
  );
}

function ClerkAppProviders({ children }: PropsWithChildren) {
  const { user: clerkUser, isLoaded: userLoaded } = useUser();
  const { signOut: clerkSignOut } = useClerkAuth();
  const { signIn: clerkSignIn, isLoaded: signInLoaded } = useSignIn();
  const { signUp: clerkSignUp, isLoaded: signUpLoaded } = useSignUp();

  const loading = !userLoaded || !signInLoaded || !signUpLoaded;

  const role =
    (clerkUser?.unsafeMetadata?.role as OpenEdRole) ||
    (clerkUser?.publicMetadata?.role as OpenEdRole) ||
    "learner";

  const profile = useMemo<OpenEdProfile | null>(() => {
    if (!clerkUser) return null;
    return {
      id: clerkUser.id,
      email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
      full_name: clerkUser.fullName ?? "OpenEd learner",
      role,
    };
  }, [clerkUser, role]);

  const signUp = useCallback(
    async (email: string, password: string, fullName = "OpenEd learner") => {
      if (!clerkSignUp) return;
      const res = await clerkSignUp.create({
        emailAddress: email,
        password,
        firstName: fullName.split(" ")[0],
        lastName: fullName.split(" ").slice(1).join(" "),
      });
      if (res.status === "missing_requirements") {
        await clerkSignUp.prepareEmailAddressVerification({ strategy: "email_code" });
      }
    },
    [clerkSignUp],
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!clerkSignIn) return;
      await clerkSignIn.create({
        identifier: email,
        password,
      });
    },
    [clerkSignIn],
  );

  const signOut = useCallback(async () => {
    await clerkSignOut();
  }, [clerkSignOut]);

  const setRole = useCallback(
    async (newRole: OpenEdRole) => {
      if (!clerkUser) return;
      await clerkUser.update({
        unsafeMetadata: {
          role: newRole,
        },
      });
    },
    [clerkUser],
  );

  const mappedUser = useMemo<AuthUser | null>(() => {
    if (!clerkUser) return null;
    return {
      id: clerkUser.id,
      email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
      user_metadata: {
        full_name: clerkUser.fullName ?? "OpenEd learner",
      },
    };
  }, [clerkUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: mappedUser,
      profile,
      role,
      loading,
      isAuthenticated: Boolean(clerkUser),
      isMockAuth: false,
      canUseDevRoleSwitcher: import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEV_ROLE_SWITCHER === "true",
      signUp,
      signIn,
      signOut,
      setRole,
    }),
    [clerkUser, mappedUser, profile, role, loading, signUp, signIn, signOut, setRole],
  );

  return (
    <AuthContext.Provider value={value}>
      <CapstoneProvider>{children}</CapstoneProvider>
    </AuthContext.Provider>
  );
}

function toRouterPath(to: string): string {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  if (base && to.startsWith(base)) {
    return to.slice(base.length) || "/";
  }
  return to;
}

function ClerkProviderWrapper({ children }: PropsWithChildren) {
  const navigate = useNavigate();
  const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
  const baseUrl = import.meta.env.BASE_URL || "/";
  const afterSignOutUrl = `${baseUrl}login`;

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      afterSignOutUrl={afterSignOutUrl}
      routerPush={(to: string) => navigate(toRouterPath(to))}
      routerReplace={(to: string) => navigate(toRouterPath(to), { replace: true })}
    >
      {children}
    </ClerkProvider>
  );
}

export function AppProviders({ children }: PropsWithChildren) {
  const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

  if (!publishableKey) {
    return <LocalAuthProviders>{children}</LocalAuthProviders>;
  }

  return (
    <ClerkProviderWrapper>
      <ClerkAppProviders>{children}</ClerkAppProviders>
    </ClerkProviderWrapper>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used inside AppProviders");
  }
  return value;
}
