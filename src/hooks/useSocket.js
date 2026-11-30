import { useContext } from 'react';

import { SocketContext } from 'src/providers/SocketProvider';

// ----------------------------------------------------------------------

export function useSocket() {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error('useSocket: Context must be used inside SocketProvider');
  }

  return context;
}
