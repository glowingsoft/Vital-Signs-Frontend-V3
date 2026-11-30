import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const RecordApi = createApi({
    reducerPath: "records",
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['records'],
    endpoints: (builder) => ({
        getAllRecords: builder.query({
            query: ({ pageno, limit, search }) => {

                let url = `/record?pageno=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (search) url += `&search=${search}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data,
            providesTags: ['records']
        }),
        getRecordById: builder.query({
            query: ({ id, time }) => {
                let url = `/record/user/${id}`;
                if (time) url += `?time=${time}`

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data,
        }),
        getRecordByIdWithVitalKey: builder.query({
            query: ({ id, time, key }) => ({
                url: `/record/user/${id}/${key}?time=${time}`,
                method: "GET"
            }),
            transformResponse: (response) => response?.data,
            providesTags: ['records']
        })
    })
})

export const { useGetAllRecordsQuery, useGetRecordByIdQuery, useGetRecordByIdWithVitalKeyQuery } = RecordApi;