import { useAppSession } from '@ismou-workspace/app-react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorAlert,
  PageHeader,
  SettingsSection,
  Skeleton,
  Stack,
} from '@ismou-workspace/ui';
import { LockIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { DocumentServerForm } from '../features/settings/document-server-form';
import { RemoveDocumentServerDialog } from '../features/settings/remove-document-server-dialog';
import { useDocumentServer } from '../features/settings/use-document-server';
import { useMessages } from '../translations';

/** The body of the page, for administrators. */
function DocumentServerSettings() {
  const t = useMessages().settings;
  const documentServer = useDocumentServer();
  const [removing, setRemoving] = useState(false);

  if (documentServer.isError) {
    return <ErrorAlert title={t.loadFailed} error={documentServer.error} />;
  }
  if (!documentServer.data) return <Skeleton className="h-64 w-full rounded-lg" />;
  const settings = documentServer.data;

  return (
    <Stack gap="lg">
      <SettingsSection title={t.documentServer.title} description={t.documentServer.description}>
        <Stack gap="md">
          <Badge variant={settings.configured ? 'tag' : 'subtle'} className="self-start">
            {settings.configured ? t.documentServer.configured : t.documentServer.notConfigured}
          </Badge>
          {/* Saved: the fields start again from what the server says. */}
          <DocumentServerForm key={settings.updatedAt ?? 'none'} settings={settings} />
        </Stack>
      </SettingsSection>
      {settings.configured && (
        <SettingsSection
          tone="danger"
          title={t.removal.sectionTitle}
          description={t.removal.sectionDescription}
        >
          <Button variant="outline" className="self-start" onClick={() => setRemoving(true)}>
            {t.removal.open}
          </Button>
          <RemoveDocumentServerDialog open={removing} onOpenChange={setRemoving} />
        </SettingsSection>
      )}
    </Stack>
  );
}

/**
 * Office's settings: the ONLYOFFICE Document Server it edits with, set by administrators of the
 * platform's apps. Without one, nothing opens.
 */
export function SettingsPage() {
  const t = useMessages().settings;
  const { administrator } = useAppSession();

  return (
    <Stack gap="xl" className="max-w-3xl">
      <PageHeader title={t.title} description={t.description} />
      {administrator ? (
        <DocumentServerSettings />
      ) : (
        <EmptyState
          variant="plain"
          icon={<LockIcon />}
          title={t.restricted.title}
          description={t.restricted.description}
        />
      )}
    </Stack>
  );
}
