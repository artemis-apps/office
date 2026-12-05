/**
 * Every text of Office's web client, in English (the source). Shared texts (`common`, the
 * design system's) come from `@ismou-workspace/translations`.
 */
export const en = {
  layout: {
    appName: 'Office',
    navigation: 'Office',
    home: 'Office',
    settings: 'Settings',
  },
  home: {
    title: 'Office',
    description:
      'Office opens your documents, spreadsheets and presentations from the apps that keep them, such as Drive. Open a file there to edit it here.',
  },
  editor: {
    opening: 'Opening the document',
    openFailed: 'Unable to open this document',
    missingFile: 'No document to open: this address names no file.',
    serverUnreachable:
      'The document server can’t be reached. Try again in a moment, or ask an administrator to check it.',
    retry: 'Try again',
  },
  settings: {
    title: 'Settings',
    description: 'What Office edits with, for everyone on the platform.',
    loadFailed: 'Unable to read the settings',
    restricted: {
      title: 'For administrators',
      description:
        'Only an administrator of the platform’s applications can change these settings.',
    },
    documentServer: {
      title: 'Document server',
      description:
        'The ONLYOFFICE Document Server that edits and previews files. Without one, nothing opens in Office.',
      configured: 'Set',
      notConfigured: 'Not set',
      url: 'Address',
      urlHint: 'As browsers reach it: the editor loads from there.',
      secret: 'Secret',
      secretHint:
        'Its JWT_SECRET, 32 characters at least. Kept on the server: it is never shown again.',
      secretKept: 'The saved secret ends as shown. Leave the field empty to keep it.',
      secretTooShort: 'Use a secret of 32 characters at least.',
      internalUrl: 'Address for Office’s server',
      internalUrlHint:
        'Only when Office’s server reaches it at another address (a private network).',
      callbackUrl: 'Address of Office for the document server',
      callbackUrlHint:
        'Only when the document server reaches Office at another address than browsers do.',
      save: 'Save',
      saved: 'The document server is saved',
      saveFailed: 'Unable to save the document server',
    },
    removal: {
      sectionTitle: 'Remove the document server',
      sectionDescription: 'Nothing opens in Office until another one is set.',
      open: 'Remove the document server',
      title: 'Remove the document server?',
      description:
        'Documents no longer open in Office, and files get no preview from it, until another one is set.',
      failed: 'Unable to remove the document server',
      confirm: 'Remove',
    },
  },
};

export type OfficeMessages = typeof en;
