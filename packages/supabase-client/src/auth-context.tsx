import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import type { TypedSupabaseClient } from "./client";

interface SupabaseContextValue {
  client: TypedSupabaseClient;
  session: Session | null;
  /** True until the initial getSession() call resolves. */
  isInitializing: boolean;
}

const SupabaseContext = createContext<SupabaseContextValue | null>(null);

export function SupabaseProvider({
  client,
  children,
}: {
  client: TypedSupabaseClient;
  children: ReactNode;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let isMounted = true;

    client.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      setSession(data.session);
      setIsInitializing(false);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);
      setIsInitializing(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [client]);

  const value = useMemo<SupabaseContextValue>(
    () => ({ client, session, isInitializing }),
    [client, session, isInitializing],
  );

  return <SupabaseContext.Provider value={value}>{children}</SupabaseContext.Provider>;
}

function useSupabaseContext(): SupabaseContextValue {
  const ctx = useContext(SupabaseContext);
  if (!ctx) {
    throw new Error("useSupabase/useSession/useUser must be used within a <SupabaseProvider>");
  }
  return ctx;
}

export function useSupabase(): TypedSupabaseClient {
  return useSupabaseContext().client;
}

export function useSession() {
  const { session, isInitializing } = useSupabaseContext();
  return { session, isInitializing };
}

export function useUser() {
  const { session } = useSupabaseContext();
  return session?.user ?? null;
}
