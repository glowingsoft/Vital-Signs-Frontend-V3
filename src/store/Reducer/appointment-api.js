import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const AppointmentApi = createApi({
    reducerPath: "appointment",
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['appointment'],
    endpoints: (builder) => ({
        getAllAppointment: builder.query({
            query: ({ pageno, limit, search, patience, doctor, status }) => {

                let url = `/appointment?pageno=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (search) url += `&search=${search}`;

                if (patience) url += `&patience=${patience}`;

                if (doctor) url += `&dr=${doctor}`;

                if (status) url += `&status=${status}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data,
            providesTags: ['appointment']
        }),
        getAppointmentById: builder.query({
            query: ({ id }) => ({
                url: `/appointment/${id}`,
                method: "GET"
            }),
            transformResponse: (response) => response?.data,
            providesTags: ['appointment']
        }),
        updateAppointmentStatus: builder.mutation({
            query: ({ id, data }) => ({
                url: `/appointment/${id}`,
                method: 'PUT',
                body: data
            }),
            invalidatesTags: ['appointment']
        })
    })
})

export const { useGetAllAppointmentQuery, useGetAppointmentByIdQuery,
    useUpdateAppointmentStatusMutation
} = AppointmentApi;