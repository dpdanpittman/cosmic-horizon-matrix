import { WidgetApi, MatrixCapabilities, WidgetApiToWidgetAction } from 'matrix-widget-api';
import type { IOpenIDCredentials } from 'matrix-widget-api';

/** Parse URL fragment params that Element passes to widgets */
function parseFragment(): Record<string, string> {
  const params: Record<string, string> = {};
  // Element passes params as ?key=val or #key=val in the widget URL
  const search = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, '?'));
  for (const [k, v] of search) params[k] = v;
  for (const [k, v] of hash) params[k] = v;
  return params;
}

export interface WidgetContext {
  api: WidgetApi;
  widgetId: string;
  userId: string;
  roomId?: string;
  openIdToken: IOpenIDCredentials;
}

/**
 * Initialize the Matrix Widget API, request capabilities, and obtain
 * an OpenID Connect token for server-side identity verification.
 */
export function initWidget(): Promise<WidgetContext> {
  return new Promise((resolve, reject) => {
    const params = parseFragment();
    const widgetId = params['widgetId'] || params['parentUrl'] || 'cosmic-horizon';
    const userId = params['userId'] || '';
    const roomId = params['roomId'];

    const api = new WidgetApi(widgetId);

    // Request capability to get OpenID token (used for server-side auth)
    api.requestCapability(MatrixCapabilities.RequiresClient);

    // Handle visibility updates from host
    api.on(
      `action:${WidgetApiToWidgetAction.UpdateVisibility}`,
      (ev: CustomEvent) => {
        ev.preventDefault();
        api.transport.reply(ev.detail, {});
      },
    );

    api.on('ready', async () => {
      try {
        // Request an OpenID token — the host client will prompt the user
        const token = await api.requestOpenIDConnectToken();
        api.sendContentLoaded();

        resolve({
          api,
          widgetId,
          userId,
          roomId,
          openIdToken: token,
        });
      } catch (err) {
        reject(new Error(`Failed to get OpenID token: ${err}`));
      }
    });

    // Start the widget API communication channel early
    api.start();

    // Timeout if Element never fires "ready" (e.g. wrong URL, blocked)
    setTimeout(() => {
      reject(new Error('Widget initialization timed out — is this running inside Element?'));
    }, 15_000);
  });
}

/**
 * Detect whether we are running inside a Matrix widget context.
 * Element passes widgetId and parentUrl as URL params.
 */
export function isWidgetContext(): boolean {
  const search = window.location.search + window.location.hash;
  return search.includes('widgetId=') || search.includes('parentUrl=');
}
