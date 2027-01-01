// A 401 from these endpoints means bad credentials or a dead session, so
// refreshing cannot help. Retrying them would loop until the rate limit is hit.
const NO_REFRESH_URLS = ['/auth/login', '/auth/refresh-token', '/auth/logout'];

/**
 * Renews an expired login and repeats the request that failed.
 * @param {object} api - axios instance
 * @param {object} auth
 * @param {() => string|null} auth.getToken
 * @param {(token: string) => boolean} auth.acceptToken - stores the new token; false if it is another user's
 * @param {() => void} auth.onSessionEnded - called when the user has to log in again
 */
export function addTokenRefresh(api, { getToken, acceptToken, onSessionEnded }) {
  let refreshing = null;

  // A page sends several requests at once; they all wait for the same refresh
  const refresh = () => {
    refreshing ??= api.post('/auth/refresh-token')
      .then((res) => acceptToken(res.data.data.accessToken))
      .finally(() => { refreshing = null; });
    return refreshing;
  };

  api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const request = error.config;
      const canRefresh = error.response?.status === 401
        && !NO_REFRESH_URLS.includes(request?.url)
        && !request._retry;
      // Without a stored login there is nothing to renew, e.g. a visitor on a public page
      if (!canRefresh || !getToken()) return Promise.reject(error);

      request._retry = true;
      const alreadyRenewed = request.headers.Authorization !== `Bearer ${getToken()}`;
      if (!alreadyRenewed) {
        try {
          if (!await refresh()) {
            onSessionEnded();
            return Promise.reject(error);
          }
        } catch (refreshError) {
          // Only a refusal ends the login. A sleeping server or lost connection must not.
          if ([401, 403].includes(refreshError.response?.status)) onSessionEnded();
          return Promise.reject(error);
        }
      }
      return api(request);
    }
  );
}
