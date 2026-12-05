import { EmptyState } from '@ismou-workspace/ui';
import { FileTextIcon } from '@phosphor-icons/react';
import { useMessages } from '../translations';

/** Office has no page of its own: other apps open their files here. */
export function HomePage() {
  const t = useMessages().home;
  return (
    <EmptyState
      variant="plain"
      icon={<FileTextIcon />}
      title={t.title}
      description={t.description}
    />
  );
}
