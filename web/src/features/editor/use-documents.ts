import type { HandleTarget } from '@ismou-workspace/contracts';
import { EDITOR_SESSION_RENEWAL_MS } from '@ismou-workspace/office-contracts';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { openDocument, renewSession } from '../../api/documents.api';

/*
 * Opening starts a session at the server: one request per page, never sent again by itself (a
 * refocus, a remount), only when asked.
 */
const ONCE = {
  staleTime: Number.POSITIVE_INFINITY,
  gcTime: Number.POSITIVE_INFINITY,
  retry: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const;

/** The longest referrer Office's API takes. */
const MAX_REFERRER_LENGTH = 2048;

/** The page (another app's) that sent the person here, if the browser says it. */
export function pageReferrer(): string | null {
  const referrer = URL.parse(document.referrer);
  const usable =
    referrer &&
    referrer.origin !== window.location.origin &&
    /^https?:$/.test(referrer.protocol) &&
    referrer.href.length <= MAX_REFERRER_LENGTH;
  return usable ? referrer.href : null;
}

/**
 * An editing session on the file the page names. The page the person came from is the editor's
 * way back when the file's provider shows it nowhere.
 */
export function useOpenedDocument(target: HandleTarget, referrer: string | null) {
  const { providerId, ownerId, id, via } = target;
  return useQuery({
    queryKey: ['office', 'open', providerId, ownerId, id, via, referrer],
    queryFn: ({ signal }) => openDocument({ providerId, ownerId, id, via, referrer }, signal),
    ...ONCE,
  });
}

/**
 * Renews the editing session while the editor is open (`EDITOR_SESSION_RENEWAL_MS`). A renewal
 * refused (the account signed out, the file no longer reached) changes nothing on screen: the
 * editor goes on, and the Document Server saves as long as the last grant holds.
 */
export function useSessionRenewal(sessionId: string) {
  useEffect(() => {
    const timer = window.setInterval(() => {
      renewSession(sessionId).catch(() => undefined);
    }, EDITOR_SESSION_RENEWAL_MS);
    return () => window.clearInterval(timer);
  }, [sessionId]);
}
