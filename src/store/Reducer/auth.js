import { createApi } from "@reduxjs/toolkit/query/react";
import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from "../baseQuery";

// const ADMIN_ACCESS_TOKEN = import.meta.env.VITE_ADMIN_ACCESS_TOKEN;

export const authApi = createApi({
  reducerPath: "auth",
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: ['profile'],
  endpoints: (builder) => ({

    login: builder.mutation({
      query: (login) => ({
        url: API_ROUTES.AUTH.LOGIN,
        method: "POST",
        body: login,
      }),
    }),
    signup: builder.mutation({
      query: (signup) => ({
        url: API_ROUTES.AUTH.REGISTER,
        method: "POST",
        body: signup,
      }),
    }),

    adminLogin: builder.mutation({
      query: (login) => ({
        url: API_ROUTES.AUTH.ADMIN_LOGIN,
        method: "POST",
        body: login,
        // headers: {
        //   'x-admin-access-token': ADMIN_ACCESS_TOKEN,
        // },
      }),
    }),
    verifyOTP: builder.mutation({
      query: (data) => ({
        url: API_ROUTES.AUTH.VERIFY,
        method: "PUT",
        body: data,
      }),
    }),
    updateProfile: builder.mutation({
      query: (data) => ({
        url: API_ROUTES.AUTH.UPDATEPROFILE,
        method: "PUT",
        body: data,
      }),
    }),
    updateDoctorProfile: builder.mutation({
      query: (data) => ({
        url: `${API_ROUTES.AUTH.DOCTORUPDATEPROFILE}/${data.id}`,
        method: "PUT",
        body: data,
      }),
    }),
    changePassword: builder.mutation({
      query: (data) => ({
        url: API_ROUTES.AUTH.CHANAGEPASSWORD,
        method: "PUT",
        body: data,
      }),
    }),
    forgotPassword: builder.mutation({
      query: ({ data }) => ({
        url: API_ROUTES.AUTH.FORGOT_PASSWORD,
        method: "PUT",
        body: data,
      }),
    }),
    resetPassword: builder.mutation({
      query: ({ data }) => ({
        url: API_ROUTES.AUTH.RESET_PASSWORD,
        method: "PUT",
        body: data,
      }),
    }),

  })
});

export const {
  useLoginMutation,
  useAdminLoginMutation,
  useSignupMutation,
  useVerifyOTPMutation,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useUpdateDoctorProfileMutation
} = authApi;
