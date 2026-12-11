import { PassThrough } from "node:stream";

import type { EntryContext } from "react-router";
import { createReadableStreamFromReadable } from "@react-router/node";
import { ServerRouter } from "react-router";
import { renderToPipeableStream } from "react-dom/server";

/**
 * React Router's default server entry, with one change: it always waits for
 * the whole page (`onAllReady`) before writing any HTML.
 *
 * The default only waits for crawlers. For everyone else it streams the shell
 * first — and on this site the shell is the warm-white `<Suspense>` placeholder
 * around each lazily loaded page (App.tsx), with the real page appended further
 * down the same file and swapped in by an inline script. Every page here is
 * prerendered to a static file, so that streaming buys nothing, but browsers
 * would paint the placeholder for a frame first: a blank flash on every page
 * change. Waiting writes the page in place, so the first paint is the page.
 */
export const streamTimeout = 5_000;

export default function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
) {
  // https://httpwg.org/specs/rfc9110.html#HEAD
  if (request.method.toUpperCase() === "HEAD") {
    return new Response(null, {
      status: responseStatusCode,
      headers: responseHeaders,
    });
  }

  return new Promise<Response>((resolve, reject) => {
    let shellRendered = false;

    // Abort the rendering stream after `streamTimeout` so it has time to
    // flush down the rejected boundaries.
    let timeoutId: ReturnType<typeof setTimeout> | undefined = setTimeout(
      () => abort(),
      streamTimeout + 1000,
    );

    const { pipe, abort } = renderToPipeableStream(
      <ServerRouter context={routerContext} url={request.url} />,
      {
        // React still splits out a finished section if it's large (over
        // ~12 KB by default), writing the placeholder first anyway. Never
        // split: the file is static, so there's nothing to gain.
        progressiveChunkSize: Number.POSITIVE_INFINITY,
        onAllReady() {
          shellRendered = true;
          const body = new PassThrough({
            final(callback) {
              // Clear the timeout so the closure isn't retained.
              clearTimeout(timeoutId);
              timeoutId = undefined;
              callback();
            },
          });
          const stream = createReadableStreamFromReadable(body);

          responseHeaders.set("Content-Type", "text/html");

          pipe(body);

          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode,
            }),
          );
        },
        onShellError(error: unknown) {
          reject(error);
        },
        onError(error: unknown) {
          responseStatusCode = 500;
          // Errors during the initial shell reject above and are logged by
          // React Router; only log the ones that surface while streaming.
          if (shellRendered) {
            console.error(error);
          }
        },
      },
    );
  });
}
