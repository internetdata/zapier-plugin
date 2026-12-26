import type { AfterResponseMiddleware, BeforeRequestMiddleware, HttpResponse, ZObject } from 'zapier-platform-core';

import packageJson from '../package.json' with { type: 'json' };

export const API = 'https://api.internetdata.io';

// Brand first, as every InternetData client names itself, so the API's usage counts the integration's lookups.
export const USER_AGENT = `internetdata-zapier/${packageJson.version}`;

// An answer past the organization's quota carries `cap_reached: true` and the basics alone. It fails the
// step, so a Zap built on the other fields never runs on without them.
export const CAPPED = 'Your organization\'s quota is used up, so this answer has the basics alone. Lookups ' +
    'answer in full again once the quota resets, or on a paid plan once the overage cap is raised in Billing.';

export const addHeaders: BeforeRequestMiddleware = (request, _z, bundle) => {
    request.headers = { ...request.headers, 'User-Agent': USER_AGENT };
    const key = bundle.authData?.apiKey;
    if (key) {
        request.headers.Authorization = `Bearer ${key}`;
    }
    return request;
};

export const handleErrors: AfterResponseMiddleware = (response, z) => {
    if (response.status === 401) {
        throw new z.errors.Error(apiMessage(response) ?? 'The API key was refused.', 'AuthenticationError', 401);
    }
    if (response.status === 429) {
        // The API sends `Retry-After` with a rate limit, over within a minute, and none with a used-up quota, which stays
        // used up until it resets: Zapier holding the step and trying again would only delay the news. A 429 that isn't
        // in the API's words came from something on the way, so it counts as a rate limit.
        const message = apiMessage(response);
        const after = response.getHeader('retry-after');
        if (message !== undefined && !after) {
            throw new z.errors.Error(message, 'QuotaUsedUp', 429);
        }
        const wait = Number(after);
        throw new z.errors.ThrottledError(message ?? 'Too many lookups at once.', wait > 0 ? wait : 60);
    }
    if (response.status >= 400) {
        throw failure(z, response);
    }
    if (isCapped(response.data)) {
        throw new z.errors.Error(CAPPED, 'QuotaUsedUp', response.status);
    }
    return response;
};

function failure(z: ZObject, response: HttpResponse): Error {
    const message = apiMessage(response) ?? `The lookup failed with HTTP ${response.status}.`;
    return new z.errors.Error(message, 'LookupFailed', response.status);
}

// The API's own words for a refusal, its body's `error`, which say what to do (fix the address, wait, use
// another key) where the status alone does not.
function apiMessage(response: HttpResponse): string | undefined {
    const body: unknown = response.data;
    if (body !== null && typeof body === 'object' && 'error' in body) {
        const text = body.error;
        if (typeof text === 'string' && text !== '') {
            return text;
        }
    }
    return undefined;
}

function isCapped(body: unknown): boolean {
    return body !== null && typeof body === 'object' && 'cap_reached' in body && body.cap_reached === true;
}
