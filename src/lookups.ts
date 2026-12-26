import { defineSearch } from 'zapier-platform-core';
import type { Bundle, PlainOutputField, ZObject } from 'zapier-platform-core';

import { API } from './middleware.js';
import spec from './spec.json' with { type: 'json' };

// Each search answers with the API's whole answer, so a field the key's plan gains or loses needs no release.

// The API's paths hold more than addresses: `myip` answers for whoever asks, which here is Zapier, and `abc.de` is a domain.
// What passes this and is no address, the API refuses.
const ADDRESS = /^(?:\d{1,3}(?:\.\d{1,3}){3}|[\da-f.]*:[\da-f.:]*(?:%\S+)?)$/i;

// Each search's sample and output fields, which scripts/spec.mjs writes from the published API spec and the
// suite holds to Zapier's schema.
interface Described {
    sample: Record<string, unknown>;
    outputFields: PlainOutputField[];
}

export const ip = defineSearch({
    key: 'ip',
    noun: 'IP Address',
    display: {
        label: 'Look Up IP Address',
        description: 'Finds where an IP address is, the network and company behind it, and whether it\'s a VPN, ' +
            'proxy, Tor exit or hosting address.',
    },
    operation: {
        inputFields: [
            {
                key: 'ip',
                label: 'IP Address',
                required: true,
                helpText: 'An IPv4 or IPv6 address, such as 8.8.8.8.',
            },
            {
                key: 'user_agent',
                label: 'User Agent',
                required: false,
                helpText: 'The User-Agent header of the request you\'re deciding on, to learn which agent it names ' +
                    'and whether this address bears that out.',
            },
        ],
        perform: async (z: ZObject, bundle: Bundle) => {
            const address = required(z, bundle.inputData.ip);
            if (!ADDRESS.test(address)) {
                throw new z.errors.Error(`"${address}" is not an IP address.`, 'InvalidInput', 400);
            }
            const agent = text(bundle.inputData.user_agent);
            const params: Record<string, string> = agent === '' ? {} : { user_agent: agent };
            return lookup(z, `/${encodeURIComponent(address)}`, params);
        },
        sample: described('ip').sample,
        outputFields: described('ip').outputFields,
    },
});

export const asn = defineSearch({
    key: 'asn',
    noun: 'Autonomous System',
    display: {
        label: 'Look Up Autonomous System',
        description: 'Finds an autonomous system\'s name, country, registry and allocation date, its prefixes, ' +
            'peers and upstreams, and the domains it hosts.',
    },
    operation: {
        inputFields: [
            {
                key: 'asn',
                label: 'AS Number',
                required: true,
                helpText: 'The AS number, as AS15169 or 15169.',
            },
        ],
        perform: async (z: ZObject, bundle: Bundle) => {
            return lookup(z, `/asn/${encodeURIComponent(required(z, bundle.inputData.asn))}`, {});
        },
        sample: described('asn').sample,
        outputFields: described('asn').outputFields,
    },
});

export const domain = defineSearch({
    key: 'domain',
    noun: 'Domain',
    display: {
        label: 'Look Up Domain',
        description: 'Finds whether a domain is registered, its DNS records and the networks they point to.',
    },
    operation: {
        inputFields: [
            {
                key: 'domain',
                label: 'Domain',
                required: true,
                helpText: 'A domain, such as example.com.',
            },
        ],
        perform: async (z: ZObject, bundle: Bundle) => {
            return lookup(z, `/domain/${encodeURIComponent(required(z, bundle.inputData.domain))}`, {});
        },
        sample: described('domain').sample,
        outputFields: described('domain').outputFields,
    },
});

function described(key: string): Described {
    const found = (spec as Record<string, Described>)[key];
    if (!found) {
        throw new Error(`src/spec.json describes no ${key} search: run npm run spec`);
    }
    return found;
}

// A search answers a list, and a lookup always finds its one answer.
async function lookup(z: ZObject, path: string, params: Record<string, string>): Promise<object[]> {
    const response = await z.request({ url: API + path, params: params });
    return [response.data as object];
}

function required(z: ZObject, value: unknown): string {
    const trimmed = text(value);
    if (trimmed === '') {
        throw new z.errors.Error('Nothing to look up.', 'InvalidInput', 400);
    }
    return trimmed;
}

function text(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
}
