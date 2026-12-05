import { eq } from 'drizzle-orm';
import type { OfficeDatabase } from '../../database/office-database';
import { documentServerSettings } from './document-server-setting.entity';

const DOCUMENT_SERVER_ROW = 'document-server';

/** The Document Server Office uses, as stored. */
export interface DocumentServerRecord {
  url: string;
  internalUrl: string | null;
  callbackUrl: string | null;
  secret: string;
  updatedBy: string;
  updatedAt: Date;
}

export function createDocumentServerSettingRepository(database: OfficeDatabase) {
  return {
    find(): DocumentServerRecord | undefined {
      const row = database
        .select()
        .from(documentServerSettings)
        .where(eq(documentServerSettings.id, DOCUMENT_SERVER_ROW))
        .get();
      return (
        row && {
          url: row.url,
          internalUrl: row.internalUrl,
          callbackUrl: row.callbackUrl,
          secret: row.secret,
          updatedBy: row.updatedBy,
          updatedAt: row.updatedAt,
        }
      );
    },

    replace(record: DocumentServerRecord): void {
      database
        .insert(documentServerSettings)
        .values({ id: DOCUMENT_SERVER_ROW, ...record })
        .onConflictDoUpdate({ target: documentServerSettings.id, set: record })
        .run();
    },

    delete(): void {
      database
        .delete(documentServerSettings)
        .where(eq(documentServerSettings.id, DOCUMENT_SERVER_ROW))
        .run();
    },
  };
}

export type DocumentServerSettingRepository = ReturnType<
  typeof createDocumentServerSettingRepository
>;
