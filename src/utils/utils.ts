
import axiosInstance from "./axios.ts";

// ----------------------------------------------------------------------

export function jwtDecode(token:any) {
  try {
    if (!token) return null;

    const parts = token.split('.');
    if (parts.length < 2) {
      throw new Error('Invalid token!');
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64));

    return decoded;
  } catch (error) {
    console.error('Error decoding token:', error);
    throw error;
  }
}

// ----------------------------------------------------------------------

export function isValidToken(accessToken:any) {
  if (!accessToken) {
    return false;
  }

  try {
    const decoded = jwtDecode(accessToken);

    if (!decoded || !('exp' in decoded)) {
      return false;
    }

    const currentTime = Date.now() / 1000;

    return decoded.exp > currentTime;
  } catch (error) {
    console.error('Error during token validation:', error);
    return false;
  }
}

// ----------------------------------------------------------------------

export function tokenExpired(exp:any) {
  const currentTime = Date.now();
  const timeLeft = exp * 1000 - currentTime;

  setTimeout(() => {
    try {
      alert('Token expired!');
      sessionStorage.removeItem('jwt_access_token');
      // window.location.href = paths.auth.jwt.signIn;
      window.location.href = '/login';
    } catch (error) {
      console.error('Error during token expiration:', error);
      throw error;
    }
  }, timeLeft);
}

// ----------------------------------------------------------------------

export async function setSession(accessToken:any) {
  try {
    if (accessToken) {
      sessionStorage.setItem('jwt_access_token', accessToken);

      const decodedToken = jwtDecode(accessToken); // ~3 days by minimals server
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
      console.log(decodedToken);
      console.log(decodedToken?.enterpriseId);
      axiosInstance.defaults.headers.common['X-TanantId'] = decodedToken?.enterpriseId;
      // if (decodedToken && 'exp' in decodedToken) {
      //   tokenExpired(decodedToken.exp);
      // } else {
      //   throw new Error('Invalid access token!');
      // }
    } else {
      sessionStorage.removeItem('jwt_access_token');
      delete axiosInstance.defaults.headers.common.Authorization;
    }
  } catch (error) {
    console.error('Error during set session:', error);
    throw error;
  }
}
