import {
  type DocumentServerInput,
  DocumentServerSettingsSchema,
  OFFICE_API_PATHS,
} from '@ismou-workspace/office-contracts';
import { fetchJson, fetchNoContent } from '@ismou-workspace/web-kit';

export function fetchDocumentServerSettings(signal?: AbortSignal) {
  return fetchJson(OFFICE_API_PATHS.documentServerSettings, DocumentServerSettingsSchema, {
    signal,
  });
}

export function saveDocumentServer(input: DocumentServerInput) {
  return fetchJson(OFFICE_API_PATHS.documentServerSettings, DocumentServerSettingsSchema, {
    method: 'PUT',
    body: input,
  });
}

export function removeDocumentServer() {
  return fetchNoContent(OFFICE_API_PATHS.documentServerSettings, { method: 'DELETE' });
}
