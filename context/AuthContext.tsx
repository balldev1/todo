// 1.1 export function
"use client";

import React, { createContext, useContext } from "react";

export type AuthState =
  | { status: "loading" }
  | { status: "authenticated"; user: any }
  | { status: "guest" };

export const AuthContext = createContext<AuthState>({
  status: "loading",
});

export const useAuth = () => useContext(AuthContext);
