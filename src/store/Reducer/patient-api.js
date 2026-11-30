import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const patientApi = createApi({
    reducerPath: "patient",
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['patient'],
    endpoints: (builder) => ({
        getAllpatient: builder.query({
            query: ({ pageno, limit, search, status }) => {

                let url = `/auth/users?pageno=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (search) url += `&search=${search}`;

                if (status) url += `&status=${status}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data,
            providesTags: ['patient']
        }),
        updateUser: builder.mutation({
            query: ({ id, data }) => ({
                url: `/admin/user/${id}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ['patient']
        }),

    })
})

export const { useGetAllpatientQuery,useUpdateUserMutation } = patientApi;