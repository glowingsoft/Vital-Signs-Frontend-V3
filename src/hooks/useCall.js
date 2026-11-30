import { useContext } from 'react';

import { CallContext } from 'src/providers/WebCallProvider';

// ----------------------------------------------------------------------

export function useCall() {
  const context = useContext(CallContext);

  if (!context) {
    throw new Error('useCall: Context must be used inside CallProvider');
  }

  return context;
}
