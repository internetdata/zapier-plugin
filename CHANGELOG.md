# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 1.0.7 - 2027-01-02

### Features

- List how the registry records an abuse contact, as a shared account or a person, among what an IP lookup answers ([`d1d9d74`](https://github.com/internetdata/zapier-plugin/commit/d1d9d7498637ccebf49001bb57c2a55c4e179e0f))

## 1.0.6 - 2026-12-27

### Fixes

- Offer the domains on an address or an AS once, as `reverse_ip` and `reverse_asn`: InternetData no longer answers their old names, `hosted_domains` and `cohosted_domains` ([`a1b0cd4`](https://github.com/internetdata/zapier-plugin/commit/a1b0cd421c0443cd0098bd4503d7f10d4e0de979))

## 1.0.5 - 2026-12-27

### Features

- List whether a residential or mobile proxy was seen at the address itself or in its IPv6 block, among what an IP lookup answers ([`b7ab784`](https://github.com/internetdata/zapier-plugin/commit/b7ab784bcde8e4bf87a9466f3994d2540a6ed93a))

## 1.0.4 - 2026-12-26

### Features

- List a place's region, and how exact its point is, among what an IP lookup answers ([`74497cd`](https://github.com/internetdata/zapier-plugin/commit/74497cd95dc64ef45a69e6bfa8640ff7ebbd8b55))

### Fixes

- Refuse a domain or `myip` typed as an IP address, which came back with no VPN flag at all ([`74497cd`](https://github.com/internetdata/zapier-plugin/commit/74497cd95dc64ef45a69e6bfa8640ff7ebbd8b55))
- Stop the Zap at once when your quota is used up, in place of trying again every minute ([`74497cd`](https://github.com/internetdata/zapier-plugin/commit/74497cd95dc64ef45a69e6bfa8640ff7ebbd8b55)), ([`eb883cf`](https://github.com/internetdata/zapier-plugin/commit/eb883cf7091eb87b9263baea22d7d818dc156194))

## 1.0.3 - 2026-12-16

### Features

- Answer IP Place, and say a spent quota stops the Zap ([`dbd3868`](https://github.com/internetdata/zapier-plugin/commit/dbd386890b8961b2a106bf83cbb032280795f26e))

## 1.0.2 - 2026-12-15

### Features

- Look up an IP address, an AS or a domain from a Zap ([`639c574`](https://github.com/internetdata/zapier-plugin/commit/639c574c64b74c6ef0ade91b9111e7ce66a7893a))
