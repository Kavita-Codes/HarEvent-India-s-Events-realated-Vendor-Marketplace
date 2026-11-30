import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  USER_STORAGE_KEY,
  VendorDashboardContext,
  WORKSPACE_STORAGE_KEY,
  readVendorUser,
  readWorkspace,
} from "./vendorDashboardStore";

export default function VendorDashboardProvider({ children }) {
  const [user, setUser] = useState(readVendorUser);
  const [workspace, setWorkspace] = useState(() => readWorkspace(user));
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = useCallback((message, tone = "success") => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      console.error("Unable to persist the vendor workspace on this device.");
    }
  }, [workspace]);

  useEffect(() => {
    return () => window.clearTimeout(toastTimer.current);
  }, []);

  const updateWorkspace = useCallback((updater) => {
    setWorkspace((current) => {
      const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
      return next;
    });
  }, []);

  const updateProfile = useCallback((patch) => {
    setWorkspace((current) => ({
      ...current,
      profile: { ...current.profile, ...patch, onboardingSaved: true },
    }));

    setUser((current) => {
      const next = { ...(current || {}), ...patch, role: "vendor" };
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event("harevent_auth_change"));
      } catch {
        console.error("Unable to update the vendor account on this device.");
      }
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new Event("harevent_auth_change"));
    } catch {
      console.error("Unable to clear the vendor session.");
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      workspace,
      toast,
      notify,
      updateWorkspace,
      updateProfile,
      logout,
    }),
    [user, workspace, toast, notify, updateWorkspace, updateProfile, logout],
  );

  return (
    <VendorDashboardContext.Provider value={value}>
      {children}
    </VendorDashboardContext.Provider>
  );
}
