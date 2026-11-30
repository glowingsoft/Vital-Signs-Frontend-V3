import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const notificationApi = createApi({
    reducerPath: "notification",
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['notification'],
    endpoints: (builder) => ({
        getAllHomenotification: builder.query({
            query: ({ pageno, limit }) => {

                let url = `/notification?pageno=${pageno}`;

                if (limit) url += `&limit=${limit}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data,
            providesTags: ['notification']
        }),
        readNotification: builder.mutation({
            query: ({ id }) => ({
                url: `/notification/read/${id}`,
                method: "PUT",
            }),
            // invalidatesTags: ['notification']
        }),
        readAllNotification: builder.mutation({
            query: () => ({
                url: `/notification/readall`,
                method: "PUT",
            }),
            invalidatesTags: ['notification']
        }),
    })
})

export const {
    useGetAllHomenotificationQuery,
    useReadNotificationMutation,
    useReadAllNotificationMutation,
} = notificationApi;