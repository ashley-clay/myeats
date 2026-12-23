# Security

Found a way to make myEats leak data, run someone's code or show the wrong school? Please **don't open a public issue**. Send a [private report](https://github.com/ashley-clay/myeats/security/advisories/new) with the steps to see it happen. We'll answer as soon as we can and credit you if you'd like.

Only the newest version, the one on the website, gets fixes.

## What's worth knowing

- There's no server, no login and no secret in this repository.
- Student data lives in the browser's own storage. Shared links carry data after the `#`, which browsers don't send to servers.
- Text from schools, shared links and food reports is treated as untrusted: it's checked, cut to size and escaped.
- The collector only reads public pages, and follows each site's robots.txt.
