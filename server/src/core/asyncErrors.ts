// Express 4 ignores the promise returned by a handler: when an async handler
// rejects, the error never reaches the error middleware, so nothing is logged
// and the request hangs or dies with an opaque 500. This patches the router's
// Layer so rejected promises are forwarded to next(err), like Express 5 does.
// Import it once, before any router is created.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Layer = require('express/lib/router/layer');

Layer.prototype.handle_request = function handle(req: any, res: any, next: (err?: any) => void) {
    const fn = this.handle;

    if (fn.length > 3) {
        // not a standard request handler
        return next();
    }

    try {
        const result = fn(req, res, next);
        if (result && typeof result.then === 'function') {
            result.then(undefined, next);
        }
    } catch (err) {
        next(err);
    }
};

export {};
