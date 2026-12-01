const test = require('node:test');
const assert = require('node:assert/strict');

const { parseProxyUrl } = require('../src/proxy/input');
const { STATUS } = require('../src/checker');

const SECRET = 'dd8fb807a1ac8c4e95b8a2642e5bedd8fc';

function proxyUrl(server) {
    return `tg://proxy?server=${encodeURIComponent(server)}&port=443&secret=${SECRET}`;
}

test('parseProxyUrl rejects link-local, expanded and mapped unsafe IPv6 servers', () => {
    const unsafeServers = [
        'fe80::1',
        'FE80::1234',
        'febf::1',
        '0:0:0:0:0:0:0:1',
        '::ffff:127.0.0.1',
        '::ffff:7f00:1',
        '::ffff:192.168.1.10',
        '2001:0db8::1',
        'ff02::1',
        'fd12:3456::1'
    ];

    for (const server of unsafeServers) {
        const parsed = parseProxyUrl(proxyUrl(server));
        assert.equal(parsed.ok, false, server);
        assert.equal(parsed.reason, STATUS.INVALID_INPUT, server);
    }
});

test('parseProxyUrl still accepts public IPv6 servers', () => {
    for (const server of ['2606:4700::1111', '2a00:1450:4001:81b::200e', '::ffff:8.8.8.8']) {
        const parsed = parseProxyUrl(proxyUrl(server));
        assert.equal(parsed.ok, true, server);
    }
});
