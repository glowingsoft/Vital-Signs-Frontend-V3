import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const faqApi = createApi({
    reducerPath: "faqs",
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['faqs'],
    endpoints: (builder) => ({
        getAllHomeFaqs: builder.query({
            query: ({ pageno, limit }) => {

                let url = `/admin/faq?pageno=${pageno}`;

                if (limit) url += `&limit=${limit}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data?.data,
            providesTags: ['faqs']
        }),
        addNewFaq: builder.mutation({
            query: (data) => ({
                url: `/admin/faq`,
                method: "POST",
                body: data
            }),
            invalidatesTags: ['faqs']
        }),
        updateFaq: builder.mutation({
            query: ({ id, data }) => ({
                url: `/admin/faq/${id}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ['faqs']
        }),
        deleteFaq: builder.mutation({
            query: ({ id }) => ({
                url: `/admin/faq/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ['faqs']
        }),
    })
})

export const { useGetAllHomeFaqsQuery, useAddNewFaqMutation, useUpdateFaqMutation, useDeleteFaqMutation } = faqApi;