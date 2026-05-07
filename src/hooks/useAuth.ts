import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

const SESSION_START_KEY = "altiryaq_session_start";
const SESSION_MAX_MS = 24 * 60 * 60 * 1000; // 24 hours

const enforceMaxAge = async (sess: Session | null) => {
  if (!sess) {
    localStorage.removeItem(SESSION_START_KEY);
    return sess;
  }
  const startRaw = localStorage.getItem(SESSION_START_KEY);
  const now = Date.now();
  if (!startRaw) {
    localStorage.setItem(SESSION_START_KEY, String(now));
    return sess;
  }
  const start = Number(startRaw);
  if (Number.isFinite(start) && now - start > SESSION_MAX_MS) {
    await supabase.auth.signOut();
    localStorage.removeItem(SESSION_START_KEY);
    return null;
  }
  return sess;
};

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, sess) => {
      if (event === "SIGNED_IN") {
        localStorage.setItem(SESSION_START_KEY, String(Date.now()));
      }
      if (event === "SIGNED_OUT") {
        localStorage.removeItem(SESSION_START_KEY);
      }
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        // defer to avoid deadlock
        setTimeout(async () => {
          const { data } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", sess.user.id)
            .eq("role", "admin")
            .maybeSingle();
          const adminFlag = !!data;
          setIsAdmin(adminFlag);
          const { data: prof } = await supabase
            .from("profiles")
            .select("status")
            .eq("user_id", sess.user.id)
            .maybeSingle();
          setIsApproved(adminFlag || prof?.status === "approved");
        }, 0);
      } else {
        setIsAdmin(false);
        setIsApproved(false);
      }
    });

    supabase.auth.getSession().then(async ({ data: { session: raw } }) => {
      const sess = await enforceMaxAge(raw);
      setSession(sess);
      setUser(sess?.user ?? null);
      setLoading(false);
      if (sess?.user) {
        supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", sess.user.id)
          .eq("role", "admin")
          .maybeSingle()
          .then(({ data }) => {
            const adminFlag = !!data;
            setIsAdmin(adminFlag);
            supabase
              .from("profiles")
              .select("status")
              .eq("user_id", sess.user.id)
              .maybeSingle()
              .then(({ data: prof }) => setIsApproved(adminFlag || prof?.status === "approved"));
          });
      }
    });

    // Periodic check to enforce 24h max session even if tab stays open
    const interval = setInterval(async () => {
      const { data: { session: raw } } = await supabase.auth.getSession();
      const sess = await enforceMaxAge(raw);
      if (raw && !sess) {
        setSession(null);
        setUser(null);
        setIsAdmin(false);
        setIsApproved(false);
      }
    }, 60 * 1000);

    return () => {
      subscription.unsubscribe();
      clearInterval(interval);
    };
  }, []);

  return { user, session, isAdmin, isApproved, loading };
};