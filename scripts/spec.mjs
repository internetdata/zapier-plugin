// Writes src/spec.json, each search's sample and output fields, from InternetData's published API spec,
// so a field the API adds or renames reaches the integration by rerunning this and releasing. With --check it
// writes nothing, and fails when src/spec.json is not what the published spec gives.
//
//   node scripts/spec.mjs [--check]

import { readFileSync, writeFileSync } from 'node:fs';

const SPEC_URL = process.env.SPEC_URL ?? 'https://s3.internetdata.io/internetdata-public/openapi/openapi.json';
const OUT = new URL('../src/spec.json', import.meta.url);

// Each search, the path it looks up, and the example of that path's answer that is its sample.
const LOOKUPS = [
    { key: 'ip', path: '/{ip}', example: 'paid' },
    { key: 'asn', path: '/asn/{asn}', example: 'paid' },
    { key: 'domain', path: '/domain/{domain}', example: 'paid' },
];

// An object nested deeper than this is offered from the sample alone, as is a list of objects.
const MAX_DEPTH = 2;
const SCALARS = { string: 'string', integer: 'integer', number: 'number', boolean: 'boolean' };
const UPPER = new Set([
    'a', 'aaaa', 'asn', 'cdn', 'cidr', 'cname', 'dma', 'dns', 'fp', 'id', 'ip', 'isp', 'mcc', 'mnc', 'mx', 'ns', 'ok',
    'ptr', 'rdap', 'rpki', 'rwhois', 'smtp', 'ssh', 'tls', 'ttl', 'txt', 'url', 'utc', 'vpn', 'whois',
]);
const SPELLED = { bittorrent: 'BitTorrent', ips: 'IPs', ipv4: 'IPv4', ipv6: 'IPv6' };

await main();

async function main() {
    const check = process.argv.includes('--check');
    const response = await fetch(SPEC_URL);
    if (!response.ok) {
        throw new Error(`${SPEC_URL} answered HTTP ${response.status}`);
    }
    const spec = await response.json();
    const out = {};
    for (const lookup of LOOKUPS) {
        out[lookup.key] = describe(spec, lookup);
    }
    const text = JSON.stringify(out, null, 4) + '\n';
    if (check) {
        if (readFileSync(OUT, 'utf8') !== text) {
            console.error(`src/spec.json is not what ${SPEC_URL} gives: run npm run spec, then release`);
            process.exitCode = 1;
        }
        return;
    }
    writeFileSync(OUT, text);
    for (const lookup of LOOKUPS) {
        console.log(`${lookup.key}: ${out[lookup.key].outputFields.length} output fields`);
    }
}

function describe(spec, lookup) {
    const answer = spec.paths[lookup.path]?.get?.responses?.['200']?.content?.['application/json'];
    if (!answer) {
        throw new Error(`the spec has no JSON answer for GET ${lookup.path}`);
    }
    const sample = answer.examples?.[lookup.example]?.value;
    if (!sample) {
        throw new Error(`GET ${lookup.path} has no example named ${lookup.example}`);
    }
    // A capped answer fails the search, so no answer a Zap maps carries the flag.
    delete sample.cap_reached;
    return { sample: sample, outputFields: fieldsOf(spec, resolve(spec, answer.schema), '', 0) };
}

function fieldsOf(spec, schema, prefix, depth) {
    const fields = [];
    for (const [name, raw] of Object.entries(schema.properties ?? {})) {
        if (prefix === '' && name === 'cap_reached') {
            continue;
        }
        const prop = resolve(spec, raw);
        const key = prefix + name;
        const type = typeOf(prop);
        if (type === 'object') {
            if (depth < MAX_DEPTH) {
                fields.push(...fieldsOf(spec, prop, `${key}__`, depth + 1));
            }
            continue;
        }
        if (type === 'array') {
            const itemType = typeOf(resolve(spec, prop.items ?? {}));
            if (SCALARS[itemType]) {
                fields.push({ key: key, label: label(key), type: SCALARS[itemType], list: true });
            }
            continue;
        }
        const zapierType = prop.format === 'date-time' ? 'datetime' : SCALARS[type] ?? 'string';
        fields.push({ key: key, label: label(key), type: zapierType });
    }
    return fields;
}

// A $ref, or a nullable one (allOf, anyOf or oneOf of one schema beside null), as the schema it names.
function resolve(spec, schema) {
    let current = schema;
    for (;;) {
        if (current.$ref) {
            current = current.$ref.replace(/^#\//, '').split('/').reduce((node, part) => node[part], spec);
            continue;
        }
        const parts = (current.allOf ?? current.anyOf ?? current.oneOf ?? []).filter((part) => part.type !== 'null');
        if (parts.length === 1 && !current.properties) {
            current = parts[0];
            continue;
        }
        return current;
    }
}

function typeOf(schema) {
    const type = Array.isArray(schema.type) ? schema.type.find((t) => t !== 'null') : schema.type;
    if (type) {
        return type;
    }
    if (schema.properties) {
        return 'object';
    }
    return schema.items ? 'array' : 'string';
}

function label(key) {
    return key.split(/__|_/).map((word) => {
        if (SPELLED[word]) {
            return SPELLED[word];
        }
        if (UPPER.has(word)) {
            return word.toUpperCase();
        }
        return word.charAt(0).toUpperCase() + word.slice(1);
    }).join(' ');
}
