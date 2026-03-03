// GlobalLoader.tsx
import React, { useEffect, useState } from "react";
import './GlobalLoader.css'

const GlobalLoader = () => {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const start = () => setLoading(true);
    const stop = () => setLoading(false);

    window.addEventListener("axios-start", start);
    window.addEventListener("axios-stop", stop);

    return () => {
      window.removeEventListener("axios-start", start);
      window.removeEventListener("axios-stop", stop);
    };
  }, []);

  if (!loading) return null;

  return (
    <div className="global-loader-overlay">
      <div className="spinner"></div>
    </div>
  );
};

export default GlobalLoader;
