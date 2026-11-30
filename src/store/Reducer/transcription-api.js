import { createApi } from '@reduxjs/toolkit/query/react';
import { createCustomFetchBaseQuery } from '../baseQuery';


export const transcriptionApi = createApi({
    reducerPath: 'transcription',
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['transcription'],
    endpoints: (builder) => ({
        getAllTranscription: builder.query({
            query: ({ pageno, limit, search }) => {

                let url = `/transcription?pageno=${pageno + 1}`;

                if (limit) url += `&limit=${limit}`;

                if (search) url += `&search=${search}`;

                return {
                    url,
                    method: "GET"
                }

            },
            transformResponse: (response) => response?.data,
            providesTags: ['transcription'],
        }),
        getTranscriptionById: builder.query({
            query: ({ id }) => ({
                url: `/transcription/${id}`,
                method: "GET"
            }),
            providesTags: ['transcription'],
            transformResponse: (response) => response?.data,
        }),
        updateTranscription: builder.mutation({
            query: ({ id, data }) => ({
                url: `/transcription/${id}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ['transcription']
        })
    }),
});


export const { useGetAllTranscriptionQuery, useGetTranscriptionByIdQuery, useUpdateTranscriptionMutation } = transcriptionApi;