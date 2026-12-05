import { kindIconPath, type OfficeEditor } from '@ismou-workspace/office-contracts';
import {
  Button,
  DocumentTitle,
  FullPageMessage,
  FullPageSurface,
  useFavicon,
  usePageTitle,
} from '@ismou-workspace/ui';
import { useMessages } from '../../translations';
import { useDocEditor } from './use-doc-editor';
import { useSessionRenewal } from './use-documents';

/** Names the browser tab after the document, and gives it the icon of its kind. */
function DocumentTab({ name, kind }: OfficeEditor['document']) {
  usePageTitle(name);
  useFavicon(kindIconPath(kind));
  return null;
}

export interface DocumentEditorProps {
  editor: OfficeEditor;
}

/**
 * The Document Server's editor, filling the page: its own header names the document and leads
 * back (see the configuration's `customization`). A spinner covers it until it is ready.
 */
export function DocumentEditor({ editor }: DocumentEditorProps) {
  const t = useMessages();
  const { surfaceRef, state } = useDocEditor(editor);
  useSessionRenewal(editor.sessionId);

  if (state === 'failed') {
    return (
      <FullPageMessage
        title={t.editor.openFailed}
        description={t.editor.serverUnreachable}
        action={
          <Button variant="outline" onClick={() => window.location.reload()}>
            {t.editor.retry}
          </Button>
        }
      />
    );
  }
  return (
    <DocumentTitle appName={t.layout.appName}>
      <DocumentTab {...editor.document} />
      <FullPageSurface
        surfaceRef={surfaceRef}
        cover={state === 'loading' && <FullPageMessage loading title={t.editor.opening} />}
      />
    </DocumentTitle>
  );
}
