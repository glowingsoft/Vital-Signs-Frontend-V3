import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const doctorApi = createApi({
    reducerPath: "doctor",
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['doctor'],
    endpoints: (builder) => ({
        getAlldoctor: builder.query({
            query: ({ pageno, limit, search, status }) => {

                let url = `/doctor?pageno=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (search) url += `&search=${search}`;

                if (status) url += `&status=${status}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data,
            providesTags: ['doctor']
        }),
        addNewdoctor: builder.mutation({
            query: (data) => ({
                url: `/admin/doctor`,
                method: "POST",
                body: data
            }),
            invalidatesTags: ['doctor']
        }),
        updateUser: builder.mutation({
            query: ({ id, data }) => ({
                url: `/admin/user/${id}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ['doctor']
        }),
        getReviewByDoctorId: builder.query({
            query: ({ id, pageno }) => ({
                url: `/doctor/${id}/reviews?pageno=${pageno}`,
                method: "GET",
            }),
            invalidatesTags: ['doctor']
        })
    })
})

export const {
    useGetAlldoctorQuery,
    useLazyGetAlldoctorQuery,
    useAddNewdoctorMutation,
    useGetReviewByDoctorIdQuery,
    useUpdateUserMutation
} = doctorApi;