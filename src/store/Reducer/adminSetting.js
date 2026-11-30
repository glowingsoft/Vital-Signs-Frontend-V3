import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const adminSettingApi = createApi({
    reducerPath: "settings",
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['settings', 'contactSupport'],
    endpoints: (builder) => ({
        getAdminLegal: builder.query({
            query: ({ type }) => {

                let url = `/admin/${type}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data,
            providesTags: ['settings']
        }),

        updateSetting: builder.mutation({
            query: ({ type, data }) => ({
                url: `/admin/${type}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ['settings']
        }),
        contactUs: builder.query({
            query: ({ status, search, pageno, limit, type }) => {

                let url = `/admin/contact-support?type=${type}&pageno=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (status) url += `&status=${status}`;

                if (search) url += `&search=${search}`;


                return {
                    url,
                    method: "GET",
                };
            },
            providesTags: ['contactSupport'],
            transformResponse: (response) => response?.data,
        }),
        supportReply: builder.mutation({
            query: ({ id, data }) => ({
                url: `/admin/support/${id}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ['contactSupport']
        }),
        contactReply: builder.mutation({
            query: ({ id, data }) => ({
                url: `/admin/support/${id}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ['contactSupport']
        }),
        addContactUs:builder.mutation({
            query: (data) => ({
                url: `/admin/support`,
                method: "POST",
                body: data
            }),
            invalidatesTags: ['contactSupport']
        })
    })
})

export const { useGetAdminLegalQuery, useUpdateSettingMutation, useContactUsQuery, useSupportReplyMutation, useContactReplyMutation ,useAddContactUsMutation} = adminSettingApi;