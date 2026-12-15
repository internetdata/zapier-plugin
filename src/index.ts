import zapier, { defineApp } from 'zapier-platform-core';

import packageJson from '../package.json' with { type: 'json' };
import authentication from './authentication.js';
import { asn, domain, ip } from './lookups.js';
import { addHeaders, handleErrors } from './middleware.js';

export default defineApp({
    version: packageJson.version,
    platformVersion: zapier.version,
    authentication: authentication,
    beforeRequest: [addHeaders],
    afterResponse: [handleErrors],
    triggers: {},
    creates: {},
    searches: {
        [ip.key]: ip,
        [asn.key]: asn,
        [domain.key]: domain,
    },
});
