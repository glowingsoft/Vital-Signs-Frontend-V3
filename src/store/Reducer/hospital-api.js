import { createApi } from '@reduxjs/toolkit/query/react';
import { createCustomFetchBaseQuery } from '../baseQuery';


export const hospitalApi = createApi({
    reducerPath: 'hospital',
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['hospital'],
    endpoints: (builder) => ({
        getHospitals: builder.query({
            query: ({ pageno, limit, search }) => {

                let url = `/hospital/admin?pageno=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (search) url += `&search=${search}`;

                return {
                    url,
                    method: "GET"
                }

            },
            transformResponse: (response) => response?.data,
            providesTags: ['hospital'],
        }),
    }),
});


export const { useGetHospitalsQuery } = hospitalApi;