import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

export type User = {
  username: string;
  email: string | null;
  role: "user" | "admin";
};

type UserContextType = {
  user: User | null;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const res = await axios.get("http://localhost/petshop_api/check_auth.php", {
        withCredentials: true,
      });
      if (res.data.status === "logged_in") {
        setUser({
          username: res.data.username,
          email: res.data.email ?? null,
          role: res.data.role === "admin" ? "admin" : "user",
        });
      } else {
        setUser(null);
      }
    } catch (e) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, isLoading, refreshUser }}>
      {children}
    </UserContext.Provider>
  );
}
