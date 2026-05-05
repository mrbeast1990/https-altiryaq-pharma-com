import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, sess) => {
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

    supabase.auth.getSession().then(({ data: { session: sess } }) => {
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

    return () => subscription.unsubscribe();
  }, []);

  return { user, session, isAdmin, isApproved, loading };
};