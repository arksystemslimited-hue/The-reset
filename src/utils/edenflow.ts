/**
 * EdenFlow replaces MyReset as the place members keep their growth work moving.
 * Set the link once here; every former MyReset entry point uses it.
 * TODO(SWS): replace with the confirmed EdenFlow link.
 */
export const EDENFLOW_URL = 'https://edenflow.app';

export const openEdenFlow = () => {
  if (typeof window !== 'undefined') {
    window.open(EDENFLOW_URL, '_blank', 'noopener,noreferrer');
  }
};
