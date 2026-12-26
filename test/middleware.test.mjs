// The middleware every request passes through, against stand-ins for Zapier's request and response.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import zapier from 'zapier-platform-core';

import { addHeaders, CAPPED, handleErrors, USER_AGENT } from '../dist/middleware.js';

const z = { errors: zapier.errors };
const version = JSON.parse(readFileSync('package.json', 'utf8')).version;

test('names the integration first in the User-Agent, with its version', () => {
    const request = addHeaders({ url: 'https://api.internetdata.io/8.8.8.8', headers: {} }, z, { authData: {} });
    assert.equal(USER_AGENT, `internetdata-zapier/${version}`);
    assert.equal(request.headers['User-Agent'], USER_AGENT);
    assert.equal(request.headers.Authorization, undefined);
});

test('sends the key as a Bearer token', () => {
    const request = addHeaders({ url: 'https://api.internetdata.io/8.8.8.8' }, z, { authData: { apiKey: 'k1' } });
    assert.equal(request.headers.Authorization, 'Bearer k1');
});

test('passes an answer through', () => {
    const response = answer(200, { ip: '8.8.8.8', cap_reached: false });
    assert.equal(handleErrors(response, z), response);
});

test('fails a capped answer, saying what to do', () => {
    assert.throws(() => handleErrors(answer(200, { ip: '8.8.8.8', cap_reached: true }), z), (err) => {
        assert.equal(JSON.parse(err.message).message, CAPPED);
        return true;
    });
});

test('fails a refused key as an authentication error, in the API\'s words', () => {
    assert.throws(() => handleErrors(answer(401, { error: 'invalid API key' }), z), (err) => {
        const parsed = JSON.parse(err.message);
        assert.equal(parsed.message, 'invalid API key');
        assert.equal(parsed.code, 'AuthenticationError');
        return true;
    });
});

test('throttles on 429, for as long as the API asks', () => {
    assert.throws(() => handleErrors(answer(429, { error: 'rate limit exceeded' }, { 'retry-after': '7' }), z),
        (err) => {
            assert.equal(err.name, 'ThrottledError');
            assert.equal(JSON.parse(err.message).delay, 7);
            return true;
        });
});

test('fails a used-up quota at once, which carries no Retry-After', () => {
    assert.throws(() => handleErrors(answer(429, { error: 'monthly quota used up' }), z), (err) => {
        const parsed = JSON.parse(err.message);
        assert.equal(err.name, 'AppError');
        assert.equal(parsed.code, 'QuotaUsedUp');
        assert.equal(parsed.message, 'monthly quota used up');
        return true;
    });
});

test('holds the step a minute on a 429 whose wait it cannot read, or that the API did not write', () => {
    const cases = [
        answer(429, { error: 'rate limit exceeded' }, { 'retry-after': '0' }),
        answer(429, { error: 'rate limit exceeded' }, { 'retry-after': 'Wed, 21 Oct 2026 07:28:00 GMT' }),
        answer(429, '<html>'),
    ];
    for (const response of cases) {
        assert.throws(() => handleErrors(response, z), (err) => {
            assert.equal(err.name, 'ThrottledError');
            assert.equal(JSON.parse(err.message).delay, 60);
            return true;
        });
    }
});

test('fails any other refusal in the API\'s words, or with its status', () => {
    assert.throws(() => handleErrors(answer(400, { error: 'not an IP address' }), z), /not an IP address/);
    assert.throws(() => handleErrors(answer(502, '<html>'), z), /HTTP 502/);
});

function answer(status, data, headers = {}) {
    return {
        status: status,
        data: data,
        getHeader: (name) => headers[name.toLowerCase()],
    };
}
