import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  ErrorAlert,
} from '@ismou-workspace/ui';
import { useMessages } from '../../translations';
import { useRemoveDocumentServer } from './use-document-server';

export interface RemoveDocumentServerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Removes the Document Server: nothing opens in Office until another is set. */
export function RemoveDocumentServerDialog({
  open,
  onOpenChange,
}: RemoveDocumentServerDialogProps) {
  const messages = useMessages();
  const t = messages.settings.removal;
  const remove = useRemoveDocumentServer();

  function handleOpenChange(next: boolean) {
    remove.reset();
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>{t.description}</DialogDescription>
        </DialogHeader>
        <ErrorAlert title={t.failed} error={remove.error} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{messages.common.cancel}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            loading={remove.isPending}
            onClick={() => remove.mutate(undefined, { onSuccess: () => handleOpenChange(false) })}
          >
            {t.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
