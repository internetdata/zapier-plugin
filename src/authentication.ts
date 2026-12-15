import type { Authentication, Bundle, ZObject } from 'zapier-platform-core';

import { API } from './middleware.js';

// The entitlement answers 401 for a key that is not one, and names the plan behind one that is, without
// spending a lookup.
async function test(z: ZObject, _bundle: Bundle): Promise<unknown> {
    const response = await z.request({ url: `${API}/api/v1/entitlement` });
    return response.data;
}

export default {
    type: 'custom',
    fields: [
        {
            key: 'apiKey',
            label: 'API Key',
            type: 'password',
            required: true,
            helpText: 'An API key from the [InternetData console](https://app.internetdata.io), with the Lookups scope.',
        },
    ],
    test: test,
    connectionLabel: '{{plan.name}} plan',
} satisfies Authentication;
