import { useCallback, useEffect, useMemo, useState } from 'react';

import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Stack from '@mui/material/Stack';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { fSub, today } from 'src/utils/format-time';
import { uuidv4 } from 'src/utils/uuidv4';

import { createConversation } from 'src/actions/chat';

import { Iconify } from 'src/components/iconify';

import { useMockedUser } from 'src/auth/hooks';
import { useSendMessageMutation } from 'src/store/Reducer/chat';
import { useLocation } from 'react-router';

// ----------------------------------------------------------------------

export function ChatMessageInput({
  disabled,
  recipients,
  onAddRecipients,
  selectedConversationId,
  // setPageNumber,
  setMessages,
  setNewMessage,
  socket,
  refetch,
  contacts
}) {
  const router = useRouter();

  const { user } = useMockedUser();

  const { state } = useLocation();

  const [message, setMessage] = useState('');

  const [sendMessage, { isLoading }] = useSendMessageMutation();

  const myContact = useMemo(
    () => ({
      id: `${user?.id}`,
      role: `${user?.role}`,
      email: `${user?.email}`,
      address: `${user?.address}`,
      name: `${user?.displayName}`,
      lastActivity: today(),
      avatarUrl: `${user?.photoURL}`,
      phoneNumber: `${user?.phoneNumber}`,
      status: 'online',
    }),
    [user]
  );

  const messageData = useMemo(
    () => ({
      id: uuidv4(),
      attachments: [],
      content: message,
      contentType: 'text',
      createdAt: fSub({ minutes: 1 }),
      senderId: myContact.id,
    }),
    [message, myContact.id]
  );

  const conversationData = useMemo(
    () => ({
      id: uuidv4(),
      messages: [messageData],
      participants: [...recipients, myContact],
      type: recipients.length > 1 ? 'GROUP' : 'ONE_TO_ONE',
      unreadCount: 0,
    }),
    [messageData, myContact, recipients]
  );



  const handleChangeMessage = useCallback((event) => {
    setMessage(event.target.value);
  }, []);

  const handleSendMessage = useCallback(
    async (event) => {
      try {
        if (event.key === 'Enter' || event.target.id === 'chat-message-send') {
          if (message) {
            if (selectedConversationId) {
              let response = await sendMessage({ conversationId: selectedConversationId, data: { content: message } });
              if (state?.user) {

                const newContact = contacts?.find((contact) => contact?.otherUser?._id === selectedConversationId);

                if (!newContact) {
                  refetch();

                }

              }

              if (!response?.error) {
                setNewMessage(response?.data?.data?.data);
                setMessages((prev) => {
                  let previous = [...prev];
                  // console.log()
                  previous.push(response?.data?.data?.data);
                  const distinctArray = Array.from(
                    new Map(previous?.map((item) => [item?._id, item])).values()
                  );
                  return distinctArray;
                });
              }


              ;
            } else {
              const res = await createConversation(conversationData);

              router.push(`${paths.dashboard.chat}?id=${res.conversation.id}`);

              onAddRecipients([]);
            }
          }
          setMessage('');
        }
      } catch (error) {
        console.error(error);
      }
    },
    [conversationData, message, messageData, onAddRecipients, router, selectedConversationId]
  );

  return (
    <>
      <InputBase
        name="chat-message"
        id="chat-message-input"
        value={message}
        onKeyUp={handleSendMessage}
        onChange={handleChangeMessage}
        placeholder="Type a message"
        disabled={disabled || isLoading}

        endAdornment={
          <Stack direction="row" sx={{ flexShrink: 0 }}>
            <IconButton onClick={handleSendMessage} disabled={disabled || !message} id="chat-message-send">
              <Iconify icon="prime:send" />
            </IconButton>

          </Stack>
        }
        sx={{
          px: 1,
          height: 56,
          flexShrink: 0,
          borderTop: (theme) => `solid 1px ${theme.vars.palette.divider}`,
        }}
      />

    </>
  );
}
