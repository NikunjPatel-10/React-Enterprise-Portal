import { useRef } from "react";

export const useDropdownCache = () => {
  const cache = useRef<Record<string, any[]>>({});

  const getCached = (key: string) => cache.current[key];
  const setCached = (key: string, data: any[]) => {
    cache.current[key] = data;
  };

  return { getCached, setCached };
};