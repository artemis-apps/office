import type { Platform } from '@ismou-workspace/app-server';
import {
  DocumentServerInputSchema,
  type DocumentServerSettings,
  OFFICE_API_PATHS,
} from '@ismou-workspace/office-contracts';
import { validate } from '@ismou-workspace/server-kit';
import { Hono } from 'hono';
import type { DocumentServerSettingsService } from './document-server-settings.service';

export interface DocumentServerSettingsRoutesOptions {
  settingsService: DocumentServerSettingsService;
  /** Administrators of the platform's apps only. */
  requireAdministrator: Platform['requireAdministrator'];
}

/** The Document Server Office uses: what administrators see and set of it. */
export function createDocumentServerSettingsRoutes({
  settingsService,
  requireAdministrator,
}: DocumentServerSettingsRoutesOptions) {
  const path = OFFICE_API_PATHS.documentServerSettings;
  return new Hono()
    .get(path, requireAdministrator, (context) => {
      context.header('Cache-Control', 'no-store');
      return context.json(settingsService.settings() satisfies DocumentServerSettings);
    })
    .put(path, requireAdministrator, validate('json', DocumentServerInputSchema), (context) => {
      const settings = settingsService.update(
        context.req.valid('json'),
        context.get('current').account.id,
      );
      return context.json(settings satisfies DocumentServerSettings);
    })
    .delete(path, requireAdministrator, (context) => {
      settingsService.clear();
      return context.body(null, 204);
    });
}
