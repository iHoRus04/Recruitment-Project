import Cookies from "js-cookie";

// const API_DOMAIN = "https://recruitment-api-psap.onrender.com/";

// const request = async (path, options = {}) => {
//   try {
//     const response = await fetch(API_DOMAIN + path, {
//       headers: {
//         "Content-Type": "application/json",
//       },
//       ...options,
//     });
//     if (!response.ok) {
//       throw new Error(`Fetch API error! status: ${response.status}`);
//     }

//     return await response.json();
//   } catch (error) {
//     console.error("Fetch error:", error);
//     throw error;
//   }
// };
// export const get = (path) => request(path);
// export const post = (path, data) =>
//   request(path, {
//     method: "POST",
//     body: JSON.stringify(data),
//   });
// export const update = (path, data) =>
//   request(path, {
//     method: "PATCH",
//     body: JSON.stringify(data),
//   });
// export const del = (path) =>
//   request(path, {
//     method: "DELETE",
//   });

const BACKEND_API_URL = import.meta.env.VITE_BACKEND_API_URL;

let refreshPromise = null;

const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const response = await fetch(`${BACKEND_API_URL}auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json();

      if (!response.ok || !data.token || !data.expiresAt) {
        throw new Error(data.message || "Phiên đăng nhập đã hết hạn");
      }

      Cookies.set("token", data.token, {
        expires: new Date(data.expiresAt),
      });

      return data.token;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

const backendRequest = async (path, options = {}, responseType = "json") => {
  if (!BACKEND_API_URL) {
    throw new Error("VITE_BACKEND_API_URL is not configured");
  }

  const { token = Cookies.get("token"), ...requestOptions } = options;
  const isMultipart = typeof FormData !== "undefined" && requestOptions.body instanceof FormData;
  const headers = {
    ...(isMultipart ? {} : { "Content-Type": "application/json" }),
    ...requestOptions.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response = await fetch(`${BACKEND_API_URL}${path}`, {
    ...requestOptions,
    headers,
    credentials: "include",
  });
  const readBody = (res) => res.status === 204 ? null : responseType === "blob" && res.ok ? res.blob() : res.json();
  let data = await readBody(response);
  const isAuthRequest = ["auth/login", "auth/register", "auth/refresh" , "auth/logout"].some(
    (authPath) => path.startsWith(authPath),
  );

  if (response.status === 401 && !isAuthRequest) {
    let newToken;

    try {
      newToken = await refreshAccessToken();
    } catch (error) {
      Cookies.remove("token");
      Cookies.remove("id");
      Cookies.remove("companyId");
      Cookies.remove("email");
      throw error;
    }

    response = await fetch(`${BACKEND_API_URL}${path}`, {
      ...requestOptions,
      headers: {
        ...headers,
        Authorization: `Bearer ${newToken}`,
      },
      credentials: "include",
    });
    data = await readBody(response);
  }

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith("auth/login")) {
      Cookies.remove("token");
      Cookies.remove("id");
      Cookies.remove("companyId");
      Cookies.remove("email");
    }

    throw new Error(
      data.message || `Backend request failed: ${response.status}`,
    );
  }

  return data;
};

export const backendGet = (path, token) => backendRequest(path, { token });

export const backendPost = (path, data, token) =>
  backendRequest(path, {
    method: "POST",
    body: typeof FormData !== "undefined" && data instanceof FormData
      ? data
      : JSON.stringify(data),
    token,
  });

export const backendDownload = (path, token) =>
  backendRequest(path, { token }, "blob");

export const backendPatch = (path, data, token) =>
  backendRequest(path, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
  });

export const backendDelete = (path, token) =>
  backendRequest(path, {
    method: "DELETE",
    token,
  });
