import { type HandleTarget, parseHandleQuery } from '@ismou-workspace/contracts';
import { FullPageMessage } from '@ismou-workspace/ui';
import { useSearchParams } from 'react-router';
import { DocumentEditor } from '../features/editor/document-editor';
import { pageReferrer, useOpenedDocument } from '../features/editor/use-documents';
import { useMessages } from '../translations';

/** `open`: another app sends someone here to see, or edit, one of its files. */
export function OpenDocumentPage() {
  const t = useMessages().editor;
  const [searchParams] = useSearchParams();
  const target = parseHandleQuery(searchParams);
  if (!target) return <FullPageMessage title={t.openFailed} description={t.missingFile} />;
  return <OpenedDocument target={target} />;
}

function OpenedDocument({ target }: { target: HandleTarget }) {
  const t = useMessages().editor;
  const opened = useOpenedDocument(target, pageReferrer());
  if (opened.isError) {
    return <FullPageMessage title={t.openFailed} description={opened.error.message} />;
  }
  if (!opened.data) return <FullPageMessage loading title={t.opening} />;
  return <DocumentEditor editor={opened.data} />;
}
