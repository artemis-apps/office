import { fillPath } from '@ismou-workspace/contracts';
import {
  type DocumentOpening,
  OFFICE_API_PATHS,
  type OfficeEditor,
  OfficeEditorSchema,
} from '@ismou-workspace/office-contracts';
import { fetchJson, fetchNoContent } from '@ismou-workspace/web-kit';

/** Starts an editing session on a file: the editor's signed configuration. */
export function openDocument(
  opening: DocumentOpening,
  signal?: AbortSignal,
): Promise<OfficeEditor> {
  return fetchJson(OFFICE_API_PATHS.documents, OfficeEditorSchema, {
    method: 'POST',
    body: opening,
    signal,
  });
}

/** Keeps an open editor's session: a fresh grant, so the document can still be saved. */
export function renewSession(sessionId: string): Promise<void> {
  return fetchNoContent(fillPath(OFFICE_API_PATHS.sessionRenewal, { session: sessionId }), {
    method: 'POST',
  });
}
