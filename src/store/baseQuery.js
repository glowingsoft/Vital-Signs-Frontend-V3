import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { toast } from 'src/components/snackbar';
import { CONFIG } from 'src/config-global';
import { logout, setUser } from './slices/userSlice';
import { API_ROUTES } from './apiRoutes';
const prepareAuthHeaders = (headers, { getState }) => {
  const user = getState()?.user?.user;

  const token = user ? user.access_token : '';

  if (token) {
    headers.set('authorization', `Bearer ${token}`);
  }

  return headers;
};

export const createCustomFetchBaseQuery = ({ baseUrl = CONFIG.site.serverUrl } = {}) => {
  const baseQuery = fetchBaseQuery({
    baseUrl,
    prepareHeaders: prepareAuthHeaders,
  });

  const refreshBaseQuery = fetchBaseQuery({
    baseUrl: CONFIG.site.serverUrl,
    prepareHeaders: prepareAuthHeaders,
  });

  // Return the custom base query with additional 401 handling logic
  return async (args, api, extraOptions) => {
    const user = api.getState()?.user?.user;
    let result = await baseQuery(args, api, extraOptions);

    if (result?.error?.data?.statusCode === 403) {
      const refreshToken = api.getState()?.user?.user?.refresh_token;

      if (!refreshToken) {
        api.dispatch(logout());
        return result;
      }

      const refreshResult = await refreshBaseQuery(
        {
          url: '/auth/refresh-token',
          method: 'POST',
          body: { refreshToken },
        },
        api,
        extraOptions
      );

      if (refreshResult?.data?.data?.token_res?.access_token?.token) {
        const UpdatedUserData = {
          ...user,
          access_token: refreshResult?.data?.data?.token_res?.access_token?.token,
        };
        api.dispatch(setUser(UpdatedUserData));

        let result = await baseQuery(args, api, extraOptions);

        return result;
      } else {
        api.dispatch(logout());
      }
    }

    if (result?.error) {
      toast.error(result?.error?.data?.message || result?.error?.data?.error || 'Something went wrong. Please try again.');
    }
    // A 401 from a login request just means bad credentials — don't wipe storage and reload to '/'.
    const requestUrl = typeof args === 'string' ? args : args?.url;
    const isLoginRequest = [API_ROUTES.AUTH.LOGIN, API_ROUTES.AUTH.ADMIN_LOGIN].includes(requestUrl);

    if (result.error && result.error.status === 401 && !isLoginRequest) {
      localStorage.clear();
      window.location.replace('/');
    }

    return result;
  };
};
