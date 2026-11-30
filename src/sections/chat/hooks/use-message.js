// ----------------------------------------------------------------------


export function useMessage({ message, participants, currentUserId }) {


  const sender = participants.find((participant) => participant?.otherUser?._id.toString() === message?.subjectId?.toString());
  const senderDetails =
    message.subjectId?.toString() === currentUserId?.toString()
      ? { type: 'me' }
      : { avatarUrl: sender?.otherUser?.image, firstName: sender?.otherUser?.name?.split(' ')?.[0] };



  const me = senderDetails.type === 'me';

  const hasImage = message.contentType === 'image';

  return { hasImage, me, senderDetails };
}
