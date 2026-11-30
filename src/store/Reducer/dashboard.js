import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const adminDashboardApi = createApi({
    reducerPath: "dashboard",
    baseQuery: createCustomFetchBaseQuery(),
    endpoints: (builder) => ({
        getDashboard: builder.query({
            query: ({year}) => {

                let url = `/dashboard?year=${year}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data,
        }),
    })
})

export const { useGetDashboardQuery } = adminDashboardApi;