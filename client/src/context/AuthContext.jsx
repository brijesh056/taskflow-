import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("taskflow_user") || sessionStorage.getItem("taskflow_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  // On first load, confirm the stored token is still valid.
  // Token may live in localStorage (remember me) or sessionStorage (this tab only).
  useEffect(() => {
    const token = localStorage.getItem("taskflow_token") || sessionStorage.getItem("taskflow_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then(({ data }) => {
        setUser(data);
        localStorage.setItem("taskflow_user", JSON.stringify(data));
      })
      .catch(() => {
        localStorage.removeItem("taskflow_token");
        localStorage.removeItem("taskflow_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password, remember = true) => {
    const { data } = await api.post("/auth/login", { email, password });
    persistSession(data, remember);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post("/auth/register", { name, email, password });
    persistSession(data, true);
    return data;
  };

  const persistSession = (data, remember = true) => {
    const store = remember ? localStorage : sessionStorage;
    store.setItem("taskflow_token", data.token);
    const { token, ...userData } = data;
    store.setItem("taskflow_user", JSON.stringify(userData));
    setUser(userData);
  };

  const updateUser = (updatedFields) => {
    const updated = { ...user, ...updatedFields };
    setUser(updated);
    const store = localStorage.getItem("taskflow_token") ? localStorage : sessionStorage;
    store.setItem("taskflow_user", JSON.stringify(updated));
  };

  const logout = () => {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");
    sessionStorage.removeItem("taskflow_token");
    sessionStorage.removeItem("taskflow_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
