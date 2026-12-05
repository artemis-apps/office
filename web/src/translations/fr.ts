import type { Translation } from '@ismou-workspace/translations';
import type { OfficeMessages } from './en';

export const fr: Translation<OfficeMessages> = {
  layout: {
    appName: 'Office',
    navigation: 'Office',
    home: 'Office',
    settings: 'Réglages',
  },
  home: {
    title: 'Office',
    description:
      'Office ouvre vos documents, classeurs et présentations depuis les applications qui les conservent, comme Drive. Ouvrez-y un fichier pour le modifier ici.',
  },
  editor: {
    opening: 'Ouverture du document',
    openFailed: 'Impossible d’ouvrir ce document',
    missingFile: 'Aucun document à ouvrir : cette adresse ne désigne aucun fichier.',
    serverUnreachable:
      'Le serveur de documents est injoignable. Réessayez dans un instant, ou demandez à un administrateur de le vérifier.',
    retry: 'Réessayer',
  },
  settings: {
    title: 'Réglages',
    description: 'Ce avec quoi Office édite, pour tout le monde sur la plateforme.',
    loadFailed: 'Impossible de lire les réglages',
    restricted: {
      title: 'Réservé aux administrateurs',
      description:
        'Seul un administrateur des applications de la plateforme peut changer ces réglages.',
    },
    documentServer: {
      title: 'Serveur de documents',
      description:
        'Le Document Server ONLYOFFICE qui édite et prévisualise les fichiers. Sans lui, rien ne s’ouvre dans Office.',
      configured: 'Défini',
      notConfigured: 'Non défini',
      url: 'Adresse',
      urlHint: 'Telle que les navigateurs la joignent : l’éditeur se charge depuis là.',
      secret: 'Secret',
      secretHint:
        'Son JWT_SECRET, 32 caractères au moins. Gardé sur le serveur : il n’est plus jamais affiché.',
      secretKept:
        'Le secret enregistré se termine comme indiqué. Laissez le champ vide pour le garder.',
      secretTooShort: 'Utilisez un secret de 32 caractères au moins.',
      internalUrl: 'Adresse pour le serveur d’Office',
      internalUrlHint:
        'Seulement si le serveur d’Office le joint à une autre adresse (un réseau privé).',
      callbackUrl: 'Adresse d’Office pour le serveur de documents',
      callbackUrlHint:
        'Seulement si le serveur de documents joint Office à une autre adresse que les navigateurs.',
      save: 'Enregistrer',
      saved: 'Le serveur de documents est enregistré',
      saveFailed: 'Impossible d’enregistrer le serveur de documents',
    },
    removal: {
      sectionTitle: 'Retirer le serveur de documents',
      sectionDescription: 'Rien ne s’ouvre dans Office tant qu’un autre n’est pas défini.',
      open: 'Retirer le serveur de documents',
      title: 'Retirer le serveur de documents ?',
      description:
        'Les documents ne s’ouvrent plus dans Office, et les fichiers n’en reçoivent plus d’aperçu, tant qu’un autre n’est pas défini.',
      failed: 'Impossible de retirer le serveur de documents',
      confirm: 'Retirer',
    },
  },
};
