import React, { createContext, useContext, useEffect, useState } from "react";
import { httpApi } from '../api/http.api';

type AppInfo = {
  name: string;
  version: string;
  description: string;
};

const AppInfoContext = createContext<AppInfo | null>(null);

export const useAppInfo = () => useContext(AppInfoContext);

export const AppInfoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);

  useEffect(() => {
    httpApi.get("/api/app-info")
      .then((res) => {
        setAppInfo(res.data);
        if (res.data?.name) {
          document.title = res.data.name;
        }
      })
      .catch(() => setAppInfo(null));
  }, []);

  if (!appInfo) return null; // or a loading spinner

  return (
    <AppInfoContext.Provider value={appInfo}>
      {children}
    </AppInfoContext.Provider>
  );
};