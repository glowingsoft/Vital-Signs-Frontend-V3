import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const specialityApi = createApi({
    reducerPath: "speciality",
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['speciality'],
    endpoints: (builder) => ({
        getAllSpeciality: builder.query({
            query: ({ pageno, limit, search, status }) => {

                let url = `/admin/specialty?pageno=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (search) url += `&search=${search}`;

                if (status) url += `&status=${status}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data,
            providesTags: ['speciality']
        }),
        addNewSpeciality: builder.mutation({
            query: (data) => ({
                url: `/admin/specialty`,
                method: "POST",
                body: data
            }),
            invalidatesTags: ['speciality']
        }),
        updateSpeciality: builder.mutation({
            query: ({ id, data }) => ({
                url: `/admin/specialty/${id}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ['speciality']
        }),
        deleteSpeciality: builder.mutation({
            query: ( id ) => ({
                url: `/admin/specialty/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ['speciality']
        }),
    })
})

export const {
    useGetAllSpecialityQuery,
    useAddNewSpecialityMutation,
    useDeleteSpecialityMutation,
    useUpdateSpecialityMutation
} = specialityApi;