
import { Lightbox, useLightBox } from 'src/components/lightbox';
import { Scrollbar } from 'src/components/scrollbar';

import { Box, CircularProgress } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { ChatMessageItem } from './chat-message-item';

// ----------------------------------------------------------------------


export function ChatMessageList({ messages = [], participants, loading,
  hasMore,
  TOTAL_PAGES,
  selectedConversationId,
  conversationLoading,
  isFetching,
  loadMoreMessages,
  setConversations
}) {

  useEffect(() => {
    if (!selectedConversationId) return;

    setConversations((prev) => ({
      ...prev,
      byId: {
        ...prev?.byId,
        [selectedConversationId]: {
          ...prev?.byId[selectedConversationId],
          unreadCount: 0,
        },
      },
    }));
  }, [selectedConversationId]);


  messages = [...messages]?.sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  const slides = messages
    .filter((message) => message?.contentType === 'image')
    .map((message) => ({ src: message.body }));

  const lightbox = useLightBox(slides);


  const scrollRef = useRef();

  const [isUserScrolling, setIsUserScrolling] = useState(false);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;

      // User is scrolling up and reaches the top
      if (scrollTop === 0 && hasMore) {
        loadMoreMessages();
      }

      // Check if the user is scrolling manually
      if (scrollHeight - clientHeight - scrollTop > 50) {
        setIsUserScrolling(true);
      } else {
        setIsUserScrolling(false);
      }
    }
  };

  // Automatically scroll to the bottom only when a new conversation is selected or new messages are added
  useEffect(() => {
    if (selectedConversationId && !isUserScrolling) {
      const scrollToBottom = () => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      };

      const observer = new MutationObserver(() => {
        scrollToBottom();
      });

      if (scrollRef.current) {
        observer.observe(scrollRef.current, { childList: true, subtree: true });
      }

      // Cleanup observer on unmount
      return () => observer.disconnect();
    }
  }, [selectedConversationId, isUserScrolling]);

  // Add scroll event listener
  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);
      return () => scrollContainer.removeEventListener('scroll', handleScroll);
    }
  }, [hasMore, TOTAL_PAGES]);

  return (
    <>
      <Scrollbar ref={scrollRef} sx={{ px: 3, pt: 5, pb: 3, flex: '1 1 auto' }}>

        {conversationLoading || isFetching ? (
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={20} />
          </Box>
        ) : (
          <Box
            sx={{
              // display: 'flex',
              // flexDirection: 'column-reverse',
              // overflowY: 'auto',
              // height: '100%',
            }}
          >
            {messages.map((message) => (
              <ChatMessageItem
                key={message?._id}
                message={message}
                participants={participants}
                onOpenLightbox={() => lightbox.onOpen(message.body)}
              />
            ))}
          </Box>
        )}
      </Scrollbar>

      <Lightbox
        slides={slides}
        open={lightbox.open}
        close={lightbox.onClose}
        index={lightbox.selected}
      />
    </>
  );
}
