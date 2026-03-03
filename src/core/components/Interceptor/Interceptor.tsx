import { useEffect, useRef } from "react";
import {jwtDecode} from "jwt-decode";
import axiosInstance, {endpoints} from "../../../utils/axios.ts";
import {TokenResponse} from "../../utilities/model/refresh_token_model.ts";


const AxiosInterceptor = () => {
  const timeoutRef = useRef<any>(null);

  const scheduleTokenRefresh = (accessToken:any) => {
    try {
      const decoded:any = jwtDecode(accessToken);
      const currentTime = Math.floor(Date.now() / 1000);
      const timeUntilExpiry = decoded.exp - currentTime;
      const timeBeforeRefresh = timeUntilExpiry - 300; // 5 mins before expiry

      if (timeBeforeRefresh > 0) {
        timeoutRef.current = setTimeout(refreshToken, timeBeforeRefresh * 1000);
      } else {
        refreshToken().then(); // Already near expiry
      }
    } catch (e) {
      console.error("Invalid token:", e);
    }
  };

  const refreshToken = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return;

    try {
      const response = await axiosInstance.post(endpoints.auth.refreshToken,  {
        'refreshToken':refreshToken,
      });
      const res: TokenResponse = response.data;
      if (res.rcode === 200) {
        const newAccessToken = res.rdata.access_token;
        const newRefreshToken = res.rdata.refresh_token;
        localStorage.setItem("jwt_access_token", newAccessToken);
        sessionStorage.setItem("jwt_access_token", newAccessToken);
        localStorage.setItem("refreshToken", newRefreshToken);
        sessionStorage.setItem("refreshToken", newRefreshToken);
        scheduleTokenRefresh(newAccessToken); // Reschedule
      }
    } catch (error) {
      window.location.href = '/session-expired';
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("jwt_access_token");
    if (token) {
      scheduleTokenRefresh(token);
    }

    const requestInterceptor = axiosInstance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("jwt_access_token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => {
      clearTimeout(timeoutRef.current);
      axiosInstance.interceptors.request.eject(requestInterceptor);
    };
  }, []);

  return null;
};

export default AxiosInterceptor;
