import type { RouteObject } from 'react-router';
import { OFFICE_WEB_PATHS } from './app.paths';
import { OfficeLayout } from './features/layout/office-layout';
import { ErrorPage } from './pages/error.page';
import { HomePage } from './pages/home.page';
import { OpenDocumentPage } from './pages/open-document.page';
import { SettingsPage } from './pages/settings.page';

export const appRoutes: RouteObject[] = [
  {
    ErrorBoundary: ErrorPage,
    children: [
      {
        Component: OfficeLayout,
        children: [
          { path: OFFICE_WEB_PATHS.home, Component: HomePage },
          { path: OFFICE_WEB_PATHS.settings, Component: SettingsPage },
        ],
      },
      // The editor fills the window.
      { path: OFFICE_WEB_PATHS.open, Component: OpenDocumentPage },
    ],
  },
];
