# [<img src="https://s3.internetdata.io/internetdata-public/brand/mark.svg" alt="InternetData" height="28"/>](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=zapier-plugin) InternetData Zapier Integration

[![release](https://img.shields.io/github/v/release/internetdata/zapier-plugin)](CHANGELOG.md)
[![license](https://img.shields.io/github/license/internetdata/zapier-plugin)](LICENSE)

The official [InternetData](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=zapier-plugin) integration for [Zapier](https://zapier.com).

It looks up an IP address, an AS or a domain in a Zap, and hands every field of the answer to the steps after it.

## Getting Started

1. Create an API key in the [InternetData console](https://app.internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=zapier-plugin), with the Lookups scope.
2. In a Zap, add an InternetData action step and pick one of the searches below.
3. Connect your account with the key. Zapier checks it without spending a lookup.

## Actions

| Action | Input | Answers |
|---|---|---|
| Look Up IP Address | An IPv4 or IPv6 address, and optionally the request's User-Agent | Where it is, the AS, company and hostname behind it, and whether it's a VPN, proxy, Tor exit, relay, hosting, bot, carrier or satellite address, and the place its network serves |
| Look Up Autonomous System | An AS number, as `AS15169` or `15169` | The AS's name, country, registry and allocation date, its type, prefixes, peers and upstreams, and the domains it hosts |
| Look Up Domain | A domain, such as `example.com` | Whether it's registered, its DNS records and the networks they point to |

Each answer is the API's JSON as is, so your key gets every field it includes. Once your organization's quota is used up, a lookup fails and says so, so the next step never runs on a partial answer.

## Development

`npm test` builds the integration and runs its suite against the API; with `INTERNETDATA_KEY` set it also runs the keyed tests. `npm run spec` rewrites `src/spec.json`, each search's sample and output fields, from the published API spec.

## Other Integrations

There are official InternetData client libraries available for many languages including PHP, Python, Go, Java, and Ruby. See our GitHub at https://github.com/internetdata for more.

## About InternetData

Geolocation, anonymity, ownership, network, service and domain data for any IP address, AS or domain, by API or as databases you download.

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://s3.internetdata.io/internetdata-public/brand/logo-dark.svg"><img src="https://s3.internetdata.io/internetdata-public/brand/logo.svg" alt="InternetData" height="40"/></picture>](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=zapier-plugin)

## License

This project is licensed under the [MIT License](LICENSE).
