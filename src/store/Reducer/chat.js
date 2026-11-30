import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomFetchBaseQuery } from "../baseQuery";


export const chatApi = createApi({
    reducerPath: "chat",
    baseQuery: createCustomFetchBaseQuery(),
    tagTypes: ['chat'],
    endpoints: (builder) => ({
        getAllChat: builder.query({
            query: ({ pageno, limit }) => {

                let url = `/chat?pageno=${pageno}`;

                if (limit) url += `&limit=${limit}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data?.data,
            // providesTags: ['chat']
        }),
        getConversation: builder.query({
            query: ({ id, pageno, limit }) => {
                let url = `/chat/${id}/messages?pageno=${pageno}`;

                if (limit) url += `&limit=${limit}`;

                return {
                    url,
                    method: "GET"
                }
            },
            transformResponse: (response) => response?.data?.data,
            // providesTags: ['chat']
        }),
        sendMessage: builder.mutation({
            query: ({ conversationId, data }) => ({
                url: `/chat/${conversationId}/message`,
                method: "POST",
                body: data
            }),
            // invalidatesTags: ['chat']
        })
    })
})

export const {
    useGetAllChatQuery,
    useGetConversationQuery,
    useSendMessageMutation
} = chatApi;