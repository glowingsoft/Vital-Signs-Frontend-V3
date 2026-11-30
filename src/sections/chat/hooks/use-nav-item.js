// ----------------------------------------------------------------------

export function useNavItem({ conversation, currentUserId, }) {
  const { message, otherUser } = conversation;

  const participants = Array?.isArray(otherUser) ? otherUser : [otherUser];

  const participantsInConversation = participants?.filter(
    (participant) => participant._id !== currentUserId
  );

  // const lastMessage = messages?.[messages?.length - 1];
  const lastMessage = message;

  const group = participantsInConversation?.length > 1;

  const displayName = participantsInConversation?.map((participant) => participant.name).join(', ');

  const hasOnlineInGroup = group
    ? participantsInConversation.map((item) => item.status).includes('online')
    : false;

  let displayText = '';

  if (lastMessage) {
    const sender = lastMessage.otherUser?._id === currentUserId ? 'You: ' : '';

    const message = lastMessage.contentType === 'image' ? 'Sent a photo' : lastMessage?.content;

    displayText = `${sender}${message}`;
  }

  return {
    group,
    displayName,
    displayText,
    participants: participantsInConversation,
    lastActivity: lastMessage?.createdAt,
    hasOnlineInGroup,
  };
}
