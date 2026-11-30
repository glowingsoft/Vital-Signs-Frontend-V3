import { useCallback, useEffect, useRef, useState } from 'react';

import Typography from '@mui/material/Typography';

import { useRouter, useSearchParams } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { useGetContacts, useGetConversation, useGetConversations } from 'src/actions/chat';
import { DashboardContent } from 'src/layouts/dashboard';

import { useMockedUser } from 'src/auth/hooks';

import { EmptyChatContent } from 'src/components/empty-content/empty-chat-content';
import { useSocket } from 'src/hooks/useSocket';
import { ChatHeaderDetail } from '../chat-header-detail';
import { ChatMessageInput } from '../chat-message-input';
import { ChatMessageList } from '../chat-message-list';
import { ChatNav } from '../chat-nav';
import { useCollapseNav } from '../hooks/use-collapse-nav';
import { Layout } from '../layout';
import { ChatCallScreen } from '../webrtc/chat-call-screen';
import { useCallSignaling } from '../webrtc/use-calling-signaling';

// ----------------------------------------------------------------------

export function ChatView() {
  const router = useRouter();

  const { user } = useMockedUser();

  const { contacts } = useGetContacts();

  const searchParams = useSearchParams();

  const selectedConversationId = searchParams.get('id') || '';

  const [newMessage, setNewMessage] = useState(null);

  const [recipients, setRecipients] = useState([]);

  const [pageNumber, setPageNumber] = useState(1);

  const [messages, setMessages] = useState([]);

  const [hasMore, setHasMore] = useState(false);

  const { socket, connected, joinConversation, leaveConversation } = useSocket();

  const [conversations, setConversations] = useState();
  // const {
  //   callState,
  //   peer: callPeer,
  //   callMode,
  //   remoteStream: callRemoteStream,
  //   localStream: callLocalStream,
  //   isMuted: isCallMuted,
  //   isCameraOff: isCallCameraOff,
  //   errorMessage: callErrorMessage,
  //   noticeMessage: callNoticeMessage,
  //   isCallActive,
  //   startCall,
  //   acceptCall,
  //   hangUp: hangUpCall,
  //   toggleMute: toggleCallMute,
  //   toggleCamera: toggleCallCamera,
  // } = useCallSignaling({ socket, accessToken: user?.token });

  const { conversations: conversationData, conversationsLoading, refetch: conversationsRefetch } = useGetConversations();

  const { conversation, meta, refetch, isFetching, conversationError, conversationLoading } = useGetConversation({
    conversationId: selectedConversationId,
    pageno: pageNumber,
    limit: 10,
  });

  const TOTAL_PAGES = meta?.total_pages || 0;

  useEffect(() => {
    if (conversationData) {
      setConversations(conversationData);
    }
  }, [conversationData]);

  useEffect(() => {
    if (selectedConversationId) {
      conversationsRefetch();
    }
  }, [selectedConversationId, conversationsRefetch]);

  useEffect(() => {
    const check =
      Array.isArray(conversation) && conversation.length > 0
        ? conversation.every((msg) => msg?.subjectId === selectedConversationId || msg?.objectId === selectedConversationId)
        : false;

    if (conversation?.length > 0 && selectedConversationId && check) {
      setMessages((prev) => {
        const newMessages = [...prev, ...conversation];
        const distinctMessages = Array.from(new Map(newMessages.map((msg) => [msg._id, msg])).values());
        const selectedUserMessages = distinctMessages?.filter((msg) => msg?.subjectId === selectedConversationId || msg.objectId === selectedConversationId);
        return selectedUserMessages;
      });

      setHasMore(pageNumber < (meta?.total_pages || 0));
    }
  }, [pageNumber, selectedConversationId, conversation]);

  useEffect(() => {
    if (!conversation || !selectedConversationId) return;

    setMessages((prev) => {
      //  Page 1 → replace
      if (pageNumber === 1) {
        return conversation;
      }

      //  Next pages → append
      const merged = [...prev, ...conversation];

      const unique = Array.from(new Map(merged.map((msg) => [msg._id, msg])).values());

      return unique;
    });

    setHasMore(pageNumber < (meta?.total_pages || 0));
  }, [conversation, pageNumber, selectedConversationId]);

  const loadMoreMessages = () => {
    if (hasMore && pageNumber < meta?.total_pages) {
      setPageNumber((prevPage) => prevPage + 1);
    }
  };

  const roomNav = useCollapseNav();

  const conversationsNav = useCollapseNav();

  const selectedConversationIdRef = useRef(selectedConversationId);

  useEffect(() => {
    selectedConversationIdRef.current = selectedConversationId;
  }, [selectedConversationId]);

  useEffect(() => {
    if (!selectedConversationId || !connected) return undefined;

    joinConversation(selectedConversationId);
    setPageNumber(1);

    return () => {
      leaveConversation(selectedConversationId);
    };
  }, [selectedConversationId, joinConversation, leaveConversation, connected]);

  useEffect(() => {
    if (!socket) return undefined;

    const onReceivedMessage = (data) => {
      const activeConversationId = selectedConversationIdRef.current;

      if (data.subjectId !== activeConversationId && data.objectId !== activeConversationId) {
        // Don't append to current chat
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          ...data,
          contentType: data?.messageType,
        },
      ]);
    };

    const onChatUpdated = (data) => {
      setConversations((prev) => {
        if (!prev?.byId || !prev?.allIds) return prev;

        let updatedConversationId = null;

        // 1️⃣ Find conversation ID
        for (const id of prev.allIds) {
          if (prev.byId[id]?.otherUser?._id === data?.message?.subjectId) {
            updatedConversationId = id;
            break;
          }
        }

        if (!updatedConversationId) return prev;

        return {
          ...prev,
          byId: {
            ...prev.byId,
            [updatedConversationId]: {
              ...prev.byId[updatedConversationId],
              unreadCount: data?.unreadCount,
              message: {
                ...data?.message,
              },
            },
          },
        };
      });
    };

    socket.on('receivedMessage', onReceivedMessage);
    socket.on('chatUpdated', onChatUpdated);

    // Note: call signaling (incomingCall, callAnswered, iceCandidate, callRejected,
    // callEnded) is handled globally in CallProvider, not here.
    return () => {
      socket.off('receivedMessage', onReceivedMessage);
      socket.off('chatUpdated', onChatUpdated);
    };
  }, [socket]);

  const participant = contacts?.filter((participant) => participant?.otherUser?._id !== `${user?._id}`) || [];
  const singleParticipant = participant?.find((item) => item?.otherUser?._id === selectedConversationId)?.otherUser;

  useEffect(() => {
    if (conversationError || !selectedConversationId) {
      router.push(paths.dashboard.chat);
    }
  }, [conversationError, router, selectedConversationId]);

  const handleAddRecipients = useCallback((selected) => {
    setRecipients(selected);
  }, []);

  // const handleStartCall = useCallback(
  //   (mode = 'audio') => {
  //     console.log('handleStartCall', { mode, selectedConversationId, singleParticipant });
  //     if (!selectedConversationId || !singleParticipant?._id) return;
  //     startCall(singleParticipant, mode);
  //   },
  //   [selectedConversationId, singleParticipant, startCall]
  // );

  return (
    <DashboardContent maxWidth={false} sx={{ display: 'flex', flex: '1 1 auto', flexDirection: 'column' }}>
      <Typography variant="h4" sx={{ mb: { xs: 3, md: 5 } }}>
        Chat
      </Typography>

      <Layout
        selectedConversationId={selectedConversationId}
        sx={{
          minHeight: 0,
          flex: '1 1 0',
          borderRadius: 2,
          position: 'relative',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.customShadows.card,
        }}
        slots={{
          header: selectedConversationId && (
            <ChatHeaderDetail
              collapseNav={roomNav}
              // participants={participants}
              participants={participant}
              loading={conversationLoading}
              selectedConversationId={selectedConversationId}
              // onStartCall={handleStartCall}
            />
          ),
          // : (
          // <ChatHeaderCompose contacts={contacts} onAddRecipients={handleAddRecipients} />
          // ),
          nav: (
            <ChatNav
              contacts={contacts}
              conversations={conversations}
              loading={conversationsLoading}
              selectedConversationId={selectedConversationId}
              collapseNav={conversationsNav}
              newMessage={newMessage}
              setPageNumber={setPageNumber}
              setMessages={setMessages}
              refetch={refetch}
            />
          ),
          main: (
            <>
              {selectedConversationId ? (
                <ChatMessageList
                  // messages={conversation?.messages ?? []}
                  // messages={conversation ?? []}
                  messages={messages ?? []}
                  loadMoreMessages={loadMoreMessages}
                  participants={participant}
                  selectedConversationId={selectedConversationId}
                  setConversations={setConversations}
                  loading={conversationLoading}
                  hasMore={hasMore}
                  TOTAL_PAGES={TOTAL_PAGES}
                  isFetching={isFetching}
                />
              ) : (
                <EmptyChatContent title="Good morning!" description="Write something awesome..." />
              )}

              <ChatMessageInput
                setPageNumber={setPageNumber}
                recipients={recipients}
                onAddRecipients={handleAddRecipients}
                selectedConversationId={selectedConversationId}
                disabled={!recipients.length && !selectedConversationId}
                setMessages={setMessages}
                socket={socket}
                refetch={conversationsRefetch}
                setNewMessage={setNewMessage}
                contacts={contacts}
              />
            </>
          ),

          // details: selectedConversationId && (
          //   <ChatRoom
          //     collapseNav={roomNav}
          //     participants={participants}
          //     loading={conversationLoading}
          //     messages={conversation?.messages ?? []}
          //   />
          // ),
        }}
      />
      {/* <ChatCallScreen
        open={callState !== 'idle'}
        mode={callMode}
        phase={callState}
        otherUser={callPeer}
        remoteStream={callRemoteStream}
        localStream={callLocalStream}
        isMuted={isCallMuted}
        isCameraOff={isCallCameraOff}
        errorMessage={callErrorMessage}
        noticeMessage={callNoticeMessage}
        onToggleMute={toggleCallMute}
        onToggleCamera={toggleCallCamera}
        onClose={hangUpCall}
        onAccept={acceptCall}
        onDecline={hangUpCall}
      /> */}
    </DashboardContent>
  );
}
