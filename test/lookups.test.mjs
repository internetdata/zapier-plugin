// Each search and the key's test, through Zapier's own app tester, against the live API. The lookups go
// without a key, which the API answers with the basics; the key's test runs when INTERNETDATA_KEY
// is set, and with it each lookup once more.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import zapier from 'zapier-platform-core';

import App from '../dist/index.js';

const appTester = zapier.createAppTester(App);
const key = process.env.INTERNETDATA_KEY ?? '';

// Zapier's CLI validates the definition against its schema (check.sh, CI).
test('the definition names package.json\'s version and Zapier\'s', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    assert.equal(App.version, pkg.version);
    assert.equal(App.platformVersion, pkg.dependencies['zapier-platform-core']);
});

for (const authData of key === '' ? [{}] : [{}, { apiKey: key }]) {
    const keyed = authData.apiKey ? 'with a key' : 'without a key';

    test(`looks up an IP address ${keyed}`, async () => {
        const [answer] = await appTester(App.searches.ip.operation.perform, {
            authData: authData,
            inputData: { ip: ' 8.8.8.8 ' },
        });
        assert.equal(answer.ip, '8.8.8.8');
        assert.equal(typeof answer.location, 'object');
    });

    test(`looks up an AS ${keyed}`, async () => {
        const [answer] = await appTester(App.searches.asn.operation.perform, {
            authData: authData,
            inputData: { asn: 'AS15169' },
        });
        assert.equal(answer.asn, 15169);
    });

    test(`looks up a domain ${keyed}`, async () => {
        const [answer] = await appTester(App.searches.domain.operation.perform, {
            authData: authData,
            inputData: { domain: 'example.com' },
        });
        assert.equal(answer.domain, 'example.com');
    });
}

// `abc.de` is a domain and `myip` the caller, both of which the API's path answers, with no flag a Zap could act on.
for (const text of ['abc.de', 'myip', 'nope']) {
    test(`refuses ${text} as an IP address`, async () => {
        await assert.rejects(appTester(App.searches.ip.operation.perform, { authData: {}, inputData: { ip: text } }),
            /is not an IP address/);
    });
}

test('refuses a malformed address in the API\'s words', async () => {
    await assert.rejects(appTester(App.searches.ip.operation.perform, { authData: {}, inputData: { ip: '1.2.3.999' } }),
        (err) => {
            assert.equal(JSON.parse(err.message).status, 400);
            return true;
        });
});

test('looks up an IPv6 address', async () => {
    const [answer] = await appTester(App.searches.ip.operation.perform, {
        authData: {},
        inputData: { ip: '2001:4860:4860::8888' },
    });
    assert.equal(answer.ip, '2001:4860:4860::8888');
});

test('refuses a key that is not one', async () => {
    await assert.rejects(appTester(App.authentication.test, { authData: { apiKey: 'not-a-key' } }),
        /AuthenticationError/);
});

test('names the plan behind a key', { skip: key === '' && 'no INTERNETDATA_KEY' }, async () => {
    const entitlement = await appTester(App.authentication.test, { authData: { apiKey: key } });
    assert.equal(typeof entitlement.plan.name, 'string');
});
