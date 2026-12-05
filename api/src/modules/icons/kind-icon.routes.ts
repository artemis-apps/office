import { OFFICE_API_PATHS } from '@ismou-workspace/office-contracts';
import { isFileKind, kindIconSvg } from '@ismou-workspace/ui/brand/kind-icons';
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';

/** The icons change only with a release: other apps' pages may keep them a day. */
const ICON_CACHE_CONTROL = 'public, max-age=86400';

/**
 * The icons of the kinds Office handles (`/icons/document.svg`), which other apps show next to
 * its actions: public, like the app's own icon.
 */
export function createKindIconRoutes() {
  return new Hono().get(OFFICE_API_PATHS.kindIcon, (context) => {
    const kind = context.req.param('file').match(/^([a-z]+)\.svg$/)?.[1];
    if (!kind || !isFileKind(kind)) throw new HTTPException(404, { message: 'Not found.' });
    return context.body(kindIconSvg(kind), 200, {
      'content-type': 'image/svg+xml; charset=utf-8',
      'cache-control': ICON_CACHE_CONTROL,
    });
  });
}
