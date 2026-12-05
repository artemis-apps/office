import {
  DOCUMENT_SERVER_SECRET_MIN_LENGTH,
  type DocumentServerSettings,
} from '@ismou-workspace/office-contracts';
import { Button, ErrorAlert, FormField, Inline, Input, Stack, toast } from '@ismou-workspace/ui';
import { type FormEvent, useState } from 'react';
import { useMessages } from '../../translations';
import { useSaveDocumentServer } from './use-document-server';

export interface DocumentServerFormProps {
  settings: DocumentServerSettings;
}

/**
 * The Document Server's addresses and the secret it shares with Office. The saved secret never
 * comes back: its field stays empty, showing its last characters, and saving it empty keeps it.
 */
export function DocumentServerForm({ settings }: DocumentServerFormProps) {
  const t = useMessages().settings.documentServer;
  const save = useSaveDocumentServer();
  const [url, setUrl] = useState(settings.url ?? '');
  const [internalUrl, setInternalUrl] = useState(settings.internalUrl ?? '');
  const [callbackUrl, setCallbackUrl] = useState(settings.callbackUrl ?? '');
  const [secret, setSecret] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate(
      {
        url: url.trim(),
        internalUrl: internalUrl.trim() || null,
        callbackUrl: callbackUrl.trim() || null,
        secret: secret.trim() || undefined,
      },
      {
        onSuccess: () => {
          setSecret('');
          toast.success(t.saved);
        },
      },
    );
  }

  const secretMissing = !settings.configured && secret.trim() === '';
  const secretTooShort =
    secret.trim() !== '' && secret.trim().length < DOCUMENT_SERVER_SECRET_MIN_LENGTH;

  return (
    <form onSubmit={submit} className="contents">
      <Stack gap="md">
        <FormField label={t.url} htmlFor="document-server-url" hint={t.urlHint}>
          <Input
            id="document-server-url"
            type="url"
            inputMode="url"
            spellCheck={false}
            placeholder="https://documents.example.com"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </FormField>
        <FormField
          label={t.secret}
          htmlFor="document-server-secret"
          hint={settings.secretHint ? t.secretKept : t.secretHint}
          error={secretTooShort ? t.secretTooShort : undefined}
        >
          <Input
            id="document-server-secret"
            type="password"
            autoComplete="new-password"
            spellCheck={false}
            placeholder={settings.secretHint ? `••••••••${settings.secretHint}` : undefined}
            value={secret}
            aria-invalid={secretTooShort || undefined}
            onChange={(event) => setSecret(event.target.value)}
          />
        </FormField>
        <FormField
          label={t.internalUrl}
          htmlFor="document-server-internal-url"
          hint={t.internalUrlHint}
        >
          <Input
            id="document-server-internal-url"
            type="url"
            inputMode="url"
            spellCheck={false}
            placeholder={url.trim() || undefined}
            value={internalUrl}
            onChange={(event) => setInternalUrl(event.target.value)}
          />
        </FormField>
        <FormField
          label={t.callbackUrl}
          htmlFor="document-server-callback-url"
          hint={t.callbackUrlHint}
        >
          <Input
            id="document-server-callback-url"
            type="url"
            inputMode="url"
            spellCheck={false}
            placeholder={settings.officeUrl}
            value={callbackUrl}
            onChange={(event) => setCallbackUrl(event.target.value)}
          />
        </FormField>
        <ErrorAlert title={t.saveFailed} error={save.error} />
        <Inline justify="end">
          <Button
            type="submit"
            loading={save.isPending}
            disabled={url.trim() === '' || secretMissing || secretTooShort}
          >
            {t.save}
          </Button>
        </Inline>
      </Stack>
    </form>
  );
}
