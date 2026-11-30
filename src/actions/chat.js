import { useMemo } from 'react';
import { mutate } from 'swr';

import { useGetAllChatQuery, useGetConversationQuery, useSendMessageMutation } from 'src/store/Reducer/chat';
import axios, { endpoints } from 'src/utils/axios';
import { keyBy } from 'src/utils/helper';

// ----------------------------------------------------------------------

const enableServer = false;

const CHART_ENDPOINT = endpoints.chat;

const swrOptions = {
  revalidateIfStale: enableServer,
  revalidateOnFocus: enableServer,
  revalidateOnReconnect: enableServer,
};

// ----------------------------------------------------------------------

export function useGetContacts() {

  const { data: chatData, isLoading: chatLoading, error: chatError } = useGetAllChatQuery({ pageno: 1 })

  const memoizedValue = useMemo(
    () => ({
      contacts: chatData?.data || [],
      contactsLoading: chatLoading,
      contactsError: chatError,
      contactsValidating: chatLoading,
      contactsEmpty: !chatLoading && !chatData?.data && chatData?.data?.length === 0,
      chatData,
      chatLoading,
      chatError
    }),

    [chatData?.data, chatError, chatLoading]
  );

  return memoizedValue;
}

// ----------------------------------------------------------------------

export function useGetConversations() {

  const { data, isLoading, isError, refetch } = useGetAllChatQuery({ pageno: 1 }, { refetchOnMountOrArgChange: true })

  const memoizedValue = useMemo(() => {
    const byId = data?.data && data?.data?.length ? keyBy(data.data, '_id') : {};
    const allIds = Object.keys(byId);

    return {
      conversations: { byId, allIds },
      conversationsLoading: isLoading,
      conversationsError: isError,
      conversationsEmpty: !isLoading && !allIds.length,
      refetch
    };
  }, [data?.data, isError, isLoading]);


  return memoizedValue;
}

// ----------------------------------------------------------------------

export function useGetConversation({ conversationId, pageno, limit }) {

  const { data, isLoading, isFetching, error, refetch } = useGetConversationQuery(
    { id: conversationId, pageno, limit }
    , { skip: !conversationId, refetchOnMountOrArgChange: true }
  );


  const memoizedValue = useMemo(() => ({
    conversation: data?.data,
    meta: data?.meta,
    refetch,
    isFetching,
    conversationLoading: isLoading,
    conversationError: error,
    conversationValidating: isLoading,
    conversationEmpty: !isLoading && !data?.data,
  }), [data?.data, error, isLoading, isFetching, refetch]);

  return memoizedValue;
}

// ----------------------------------------------------------------------

export async function sendMessage(conversationId, messageData) {


  const [sendMessage, { data, isLoading, error }] = useSendMessageMutation();

  await sendMessage({ conversationId, message: messageData });


  return { data, isLoading, error };

  // const conversationsUrl = [CHART_ENDPOINT, { params: { endpoint: 'conversations' } }];

  // const conversationUrl = [
  //   CHART_ENDPOINT,
  //   { params: { conversationId, endpoint: 'conversation' } },
  // ];

  // /**
  //  * Work on server
  //  */
  // if (enableServer) {
  //   const data = { conversationId, messageData };
  //   await axios.put(CHART_ENDPOINT, data);
  // }

  // /**
  //  * Work in local
  //  */
  // mutate(
  //   conversationUrl,
  //   (currentData) => {
  //     const currentConversation = currentData.conversation;

  //     const conversation = {
  //       ...currentConversation,
  //       messages: [...currentConversation.messages, messageData],
  //     };

  //     return { ...currentData, conversation };
  //   },
  //   false
  // );

  // mutate(
  //   conversationsUrl,
  //   (currentData) => {
  //     const currentConversations = currentData.conversations;

  //     const conversations = currentConversations.map((conversation) =>
  //       conversation.id === conversationId
  //         ? { ...conversation, messages: [...conversation.messages, messageData] }
  //         : conversation
  //     );

  //     return { ...currentData, conversations };
  //   },
  //   false
  // );
}

// ----------------------------------------------------------------------

export async function createConversation(conversationData) {
  const url = [CHART_ENDPOINT, { params: { endpoint: 'conversations' } }];

  /**
   * Work on server
   */
  const data = { conversationData };
  const res = await axios.post(CHART_ENDPOINT, data);

  /**
   * Work in local
   */
  mutate(
    url,
    (currentData) => {
      const currentConversations = currentData.conversations;

      const conversations = [...currentConversations, conversationData];

      return { ...currentData, conversations };
    },
    false
  );

  return res.data;
}

// ----------------------------------------------------------------------

export async function clickConversation(conversationId) {
  /**
   * Work on server
   */
  if (enableServer) {
    await axios.get(CHART_ENDPOINT, { params: { conversationId, endpoint: 'mark-as-seen' } });
  }

  /**
   * Work in local
   */
  mutate(
    [CHART_ENDPOINT, { params: { endpoint: 'conversations' } }],
    (currentData) => {
      const currentConversations = currentData.conversations;

      const conversations = currentConversations.map((conversation) =>
        conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation
      );

      return { ...currentData, conversations };
    },
    false
  );
}
