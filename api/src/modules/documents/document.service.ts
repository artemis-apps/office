import type { AppSession, EntityGrant, HandledAction, Platform } from '@ismou-workspace/app-server';
import {
  type EntityGrantTarget,
  type EntityRef,
  fillPath,
  type Locale,
  parsePointer,
  type TypePermission,
} from '@ismou-workspace/contracts';
import {
  DRIVE_ITEM_OPERATIONS,
  DRIVE_ITEM_TYPE_ID,
  type DriveFileKind,
  type DriveItem,
  driveItemKind,
} from '@ismou-workspace/drive-contracts';
import {
  type DocumentOpening,
  kindIconPath,
  OFFICE_API_PATHS,
  type OfficeEditor,
} from '@ismou-workspace/office-contracts';
import type { Logger } from '@ismou-workspace/server-kit';
import { HTTPException } from 'hono/http-exception';
import type { DocumentServerConfig } from '../settings/document-server-settings.service';
import { type CoreCall, fileContent, readFile, replaceFileContent } from './core-files.gateway';
import {
  contentTypeOf,
  type DocumentFormat,
  documentFormat,
  documentKey,
  OPENED_KINDS,
  PREVIEWED_KINDS,
  previewKey,
} from './document-formats';
import type { DocumentServerClient } from './document-server.client';
import type { OfficeSession, OfficeSessionRepository } from './office-session.repository';

/** What the Document Server's callback says (its claims, signed). */
export interface DocumentServerCallback {
  key: string;
  status: number;
  /** The document as edited, for statuses 2 and 6. */
  url?: string;
  /** Its file type. */
  filetype?: string;
}

/*
 * The Document Server's callback statuses
 * (api.onlyoffice.com/docs/docs-api/usage-api/callback-handler).
 */
const CALLBACK_STATUS = {
  editing: 1,
  /** Everyone left: the document, changed, is to be saved; nobody edits it anymore. */
  readyToSave: 2,
  saveFailed: 3,
  /** Everyone left without changing it. */
  closedUnchanged: 4,
  /** Saved while still edited (force save). */
  forceSave: 6,
  forceSaveFailed: 7,
} as const;

const READ: TypePermission = `${DRIVE_ITEM_TYPE_ID}:read`;
const WRITE: TypePermission = `${DRIVE_ITEM_TYPE_ID}:write`;

/** The regional formats of each language (dates, numbers, paper). */
const REGIONS: Readonly<Record<Locale, string>> = { en: 'en-US', fr: 'fr-FR' };

/** The editor's way back, in each language. */
const BACK: Readonly<Record<Locale, string>> = { en: 'Back', fr: 'Retour' };

/** The editor's light theme: its default one (`theme-white` in ONLYOFFICE Docs 10). */
const UI_THEME = 'default-light';

interface EditorLook {
  /** The opened file's kind icon, absolute. */
  iconUrl: string;
  /** Where the logo leads: Ismou, the core. */
  homeUrl: string;
  /** Where the person came from, if known. */
  backUrl: string | null;
  locale: Locale;
}

/**
 * How the editor looks (`editorConfig.customization`, api.onlyoffice.com/docs/docs-api/usage-api/
 * config/editor/customization/customization-standard-branding): the light theme; the file's kind
 * icon as the logo, leading to Ismou (`logo` takes effect with ONLYOFFICE Docs Developer only:
 * the open-source Document Server keeps its own); and the editor's own way back, in this tab.
 */
function editorCustomization({ iconUrl, homeUrl, backUrl, locale }: EditorLook) {
  return {
    uiTheme: UI_THEME,
    logo: { image: iconUrl, imageDark: iconUrl, imageLight: iconUrl, url: homeUrl },
    ...(backUrl && { goback: { url: backUrl, text: BACK[locale], blank: false } }),
  };
}

export interface DocumentServiceOptions {
  sessions: OfficeSessionRepository;
  /** The core's API, with a token Office holds: the account's, or a grant on one file. */
  core: Pick<Platform['core'], 'forAccount' | 'withToken'>;
  /** Grants on one file, outliving the account's session (an editor saving after it left). */
  entityGrants: Pick<Platform['entityGrants'], 'exchange'>;
  documentServer: DocumentServerClient;
  /** The Document Server in use, read at each call (administrators change it). */
  documentServerConfig: () => DocumentServerConfig;
  /** Office, as browsers reach it: the editor shows its kind icons. */
  officeUrl: string;
  /** The core, as browsers reach it: the editor's logo leads there. */
  coreUrl: string;
  logger: Logger;
  now?: () => Date;
}

function fileTarget({ providerId, ownerId, id, via }: DocumentOpening): EntityGrantTarget {
  const pointer = via === null ? null : parsePointer(via);
  if (pointer === undefined) {
    throw new HTTPException(400, {
      message: 'The share the file is reached through is unreadable.',
    });
  }
  return { type: DRIVE_ITEM_TYPE_ID, providerId, ownerId, id, via: pointer };
}

/** The file's kind among those Office handles, and how the Document Server takes it. */
function handledFile(
  item: DriveItem,
  kinds: readonly DriveFileKind[],
): { kind: DriveFileKind; format: DocumentFormat } {
  if (item.kind !== 'file') {
    throw new HTTPException(415, { message: 'Office opens files, not folders.' });
  }
  const kind = driveItemKind(item);
  const format = kind && kinds.includes(kind) ? documentFormat(item, kind) : undefined;
  if (!kind || !format) {
    throw new HTTPException(415, { message: 'Office can’t open this kind of file.' });
  }
  return { kind, format };
}

const refOf = ({ type, providerId, ownerId, id }: EntityRef): EntityRef => ({
  type,
  providerId,
  ownerId,
  id,
});

/**
 * Office's documents: editing sessions on files other apps provide (the Document Server reading
 * and saving them with a grant the core issued for each), and previews.
 */
export function createDocumentService({
  sessions,
  core,
  entityGrants,
  documentServer,
  documentServerConfig,
  officeUrl,
  coreUrl,
  logger,
  now = () => new Date(),
}: DocumentServiceOptions) {
  /** Where the Document Server reaches a session's paths. */
  const sessionUrl = (pattern: string, sessionId: string) =>
    `${documentServerConfig().callbackUrl}${fillPath(pattern, { session: sessionId })}`;

  const withGrant =
    (grant: EntityGrant): CoreCall =>
    (path, init) =>
      core.withToken(grant.accessToken, path, init);

  const asAccount =
    (session: AppSession): CoreCall =>
    (path, init) =>
      core.forAccount(session, path, init);

  /** The editor that saves a document: this session when it edits, else its latest editor's. */
  function editorOf(session: OfficeSession, at: Date): OfficeSession {
    const editor =
      session.mode === 'edit' ? session : sessions.findLiveEditor(session.documentKey, at);
    if (!editor) {
      throw new HTTPException(409, { message: 'Nobody may save this document anymore.' });
    }
    return editor;
  }

  async function save(session: OfficeSession, { url, filetype }: DocumentServerCallback) {
    const editor = editorOf(session, now());
    if (!url) throw new HTTPException(400, { message: 'The saved document has no address.' });
    // The Document Server saves in another format what it can't write back (a legacy `.doc`):
    // those files never open to edit, and nothing replaces a file with another format.
    if (filetype && filetype !== editor.fileType) {
      throw new HTTPException(422, {
        message: `The document was saved as ${filetype}, not ${editor.fileType}.`,
      });
    }
    const bytes = await documentServer.download(url);
    await replaceFileContent(withGrant(editor.grant), editor.entity, {
      name: editor.fileName,
      bytes,
      contentType: contentTypeOf(editor.fileType),
    });
  }

  return {
    /**
     * Starts an editing session on a file the account reaches: editing when it may write it,
     * its provider saves new versions and the Document Server writes its format back; viewing
     * otherwise. Everyone opening the same version shares its key, hence edits it together. The
     * editor's way back leads where the provider shows the file, else where the person came from.
     */
    async open(session: AppSession, opening: DocumentOpening): Promise<OfficeEditor> {
      const target = fileTarget(opening);
      const { provider, entity } = await readFile(asAccount(session), target);
      const { kind, format } = handledFile(entity.data, OPENED_KINDS);
      const canEdit =
        format.editable &&
        entity.access.permissions.includes('write') &&
        provider.operations.includes(DRIVE_ITEM_OPERATIONS.replaceContent) &&
        session.permissions.includes(WRITE);
      const reached: EntityGrantTarget = { ...refOf(entity), via: entity.access.via };
      const grant = await entityGrants.exchange(session, reached, canEdit ? [READ, WRITE] : [READ]);

      const at = now();
      sessions.deleteExpired(at);
      const key =
        sessions.findOpenDocumentKey(reached, at) ?? documentKey(reached, entity.updatedAt);
      const mode = canEdit ? 'edit' : 'view';
      const officeSession = sessions.create(
        {
          entity: reached,
          accountId: session.account.id,
          mode,
          fileName: entity.data.name,
          fileType: format.fileType,
          documentKey: key,
          grant,
        },
        at,
      );
      const { locale } = session.preferences;
      const config = await documentServer.signConfig({
        type: 'desktop',
        width: '100%',
        height: '100%',
        documentType: format.documentType,
        document: {
          fileType: format.fileType,
          key,
          title: entity.data.name,
          url: sessionUrl(OFFICE_API_PATHS.sessionContent, officeSession.id),
          permissions: {
            edit: canEdit,
            comment: canEdit,
            review: canEdit,
            fillForms: canEdit,
            download: true,
            print: true,
          },
        },
        editorConfig: {
          mode,
          lang: locale,
          region: REGIONS[locale],
          callbackUrl: sessionUrl(OFFICE_API_PATHS.sessionCallback, officeSession.id),
          user: { id: session.account.id, name: session.account.name },
          customization: editorCustomization({
            iconUrl: `${officeUrl}${kindIconPath(kind)}`,
            homeUrl: coreUrl,
            backUrl: entity.url ?? opening.referrer ?? null,
            locale,
          }),
        },
      });
      return {
        sessionId: officeSession.id,
        documentServerUrl: documentServerConfig().publicUrl,
        document: { name: entity.data.name, kind, mode },
        config,
      };
    },

    /**
     * The account's editor is still open: its session takes a fresh grant, with the same
     * permissions, as long as the account still reaches the file. A grant lives 12 hours and
     * nothing renews it by itself: without this, a document open longer could no longer be saved.
     */
    async renew(session: AppSession, sessionId: string): Promise<void> {
      const officeSession = sessions.findLive(sessionId, now());
      if (!officeSession || officeSession.accountId !== session.account.id) {
        throw new HTTPException(404, { message: 'This session is over.' });
      }
      const permissions = officeSession.mode === 'edit' ? [READ, WRITE] : [READ];
      const grant = await entityGrants.exchange(session, officeSession.entity, permissions);
      sessions.updateGrant(officeSession.id, grant);
    },

    /** Where the Document Server reads a session's file: the address its tokens name. */
    contentUrl(sessionId: string): string {
      return new URL(sessionUrl(OFFICE_API_PATHS.sessionContent, sessionId)).href;
    },

    /** The session's file, for the Document Server. */
    async content(sessionId: string): Promise<Response> {
      const session = sessions.findLive(sessionId, now());
      if (!session) throw new HTTPException(404, { message: 'This session is over.' });
      const response = await fileContent(withGrant(session.grant), session.entity);
      const headers = new Headers({ 'cache-control': 'no-store' });
      for (const name of ['content-type', 'content-length']) {
        const value = response.headers.get(name);
        if (value) headers.set(name, value);
      }
      return new Response(response.body, { status: 200, headers });
    },

    /**
     * What the Document Server says of a document: saved (a new version through the core), or
     * closed (the next opening starts another document).
     */
    async callback(sessionId: string, callback: DocumentServerCallback): Promise<void> {
      const at = now();
      const session = sessions.findLive(sessionId, at);
      const saving =
        callback.status === CALLBACK_STATUS.readyToSave ||
        callback.status === CALLBACK_STATUS.forceSave;
      if (!session) {
        if (saving) throw new HTTPException(404, { message: 'This session is over.' });
        return;
      }
      if (callback.key !== session.documentKey) {
        throw new HTTPException(400, { message: 'This is not the session’s document.' });
      }
      switch (callback.status) {
        case CALLBACK_STATUS.readyToSave:
          await save(session, callback);
          sessions.closeDocument(session.documentKey, at);
          return;
        case CALLBACK_STATUS.forceSave:
          await save(session, callback);
          return;
        case CALLBACK_STATUS.closedUnchanged:
          sessions.closeDocument(session.documentKey, at);
          return;
        case CALLBACK_STATUS.saveFailed:
        case CALLBACK_STATUS.forceSaveFailed:
          logger.warn(
            { session: session.id, status: callback.status },
            'The document server failed to save a document.',
          );
          return;
        default:
          return;
      }
    },

    /**
     * A picture of a file's first page (the `preview` action, the core calling with a grant on
     * the file): the Document Server converts it, reading it through a session of its own.
     */
    async preview(call: HandledAction): Promise<Response> {
      const grant: EntityGrant = {
        accessToken: call.grant.accessToken,
        expiresAt: new Date(call.grant.expiresAt),
      };
      const { entity } = await readFile(withGrant(grant), call.entity);
      const { format } = handledFile(entity.data, PREVIEWED_KINDS);
      const at = now();
      const session = sessions.create(
        {
          entity: call.entity,
          accountId: null,
          mode: 'preview',
          fileName: entity.data.name,
          fileType: format.fileType,
          documentKey: previewKey(call.entity, entity.updatedAt),
          grant,
        },
        at,
      );
      try {
        const picture = await documentServer.thumbnail({
          key: session.documentKey,
          fileType: format.fileType,
          title: entity.data.name,
          url: sessionUrl(OFFICE_API_PATHS.sessionContent, session.id),
        });
        return new Response(picture, {
          headers: { 'content-type': 'image/png', 'cache-control': 'no-store' },
        });
      } finally {
        sessions.delete(session.id);
      }
    },

    /** A deleted account's sessions go, with their grants. */
    forget(accountId: string) {
      sessions.deleteByAccount(accountId);
    },
  };
}

export type DocumentService = ReturnType<typeof createDocumentService>;
