import type { OfficeEditor } from '@ismou-workspace/office-contracts';
import { useEffect, useRef, useState } from 'react';
import { type DocEditor, loadDocsApi } from './docs-api';

export type DocEditorState = 'loading' | 'ready' | 'failed';

let placeholders = 0;

/**
 * Mounts the Document Server's editor in the element `surfaceRef` points at, with the signed
 * configuration Office's API answered, and takes it down when the page goes.
 */
export function useDocEditor(editor: OfficeEditor) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<DocEditorState>('loading');

  useEffect(() => {
    const surface = surfaceRef.current;
    let cancelled = false;
    let instance: DocEditor | undefined;
    setState('loading');
    loadDocsApi(editor.documentServerUrl).then(
      (docsApi) => {
        if (cancelled || !surface) return;
        // The editor replaces its placeholder with its frame: a fresh one each time.
        const placeholder = document.createElement('div');
        placeholders += 1;
        placeholder.id = `office-editor-${placeholders}`;
        surface.replaceChildren(placeholder);
        instance = new docsApi.DocEditor(placeholder.id, {
          ...editor.config,
          events: { onAppReady: () => setState('ready') },
        });
      },
      () => {
        if (!cancelled) setState('failed');
      },
    );
    return () => {
      cancelled = true;
      instance?.destroyEditor();
      surface?.replaceChildren();
    };
  }, [editor]);

  return { surfaceRef, state };
}
