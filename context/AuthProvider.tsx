// 1.2 init function
"use client";

import { AuthContext, AuthState } from "./AuthContext";
import { useEffect, useState } from "react";
import axios from "axios";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });

  const fetchMe = async () => {
    try {
      const res = await axios.get("/api/auth/me", {
        withCredentials: true,
      });

      setAuth({
        status: "authenticated",
        user: res.data.user,
      });
    } catch {
      setAuth({ status: "guest" });
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};
