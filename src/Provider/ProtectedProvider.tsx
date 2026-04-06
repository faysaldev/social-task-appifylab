"use client";

import React, { ReactElement, ReactNode } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import {
  selectCurrentUser,
  selectToken,
} from "../redux/features/auth/authSlice";

interface ProtectedProviderProps {
  children: ReactElement | ReactNode;
}

const ProtectedProvider: React.FC<ProtectedProviderProps> = ({ children }) => {
  const user = useSelector(selectCurrentUser);
  const token = useSelector(selectToken);
  const router = useRouter();
  const isAuthenticated = !!token && !!user;

  if (!isAuthenticated) {
    if (typeof window !== "undefined") {
      router.replace("/login");
    }
    return null;
  }

  return <>{children}</>;
};

export default ProtectedProvider;
