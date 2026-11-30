import { createApi } from '@reduxjs/toolkit/query/react';
import { createCustomFetchBaseQuery } from '../baseQuery';


export const specialistApi = createApi({
    reducerPath: 'specialist',
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['specialist'],
    endpoints: (builder) => ({
        getSpecialists: builder.query({
            query: ({ pageno, limit, search }) => {

                let url = `/hospital/specialist?pageno=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (search) url += `&search=${search}`;

                return {
                    url,
                    method: "GET"
                }

            },
            transformResponse: (response) => response?.data,
            providesTags: ['specialist'],
        }),
    }),
});


export const { useGetSpecialistsQuery } = specialistApi;