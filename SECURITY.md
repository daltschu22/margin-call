# Security review — 10 October 2026

Scope: the Margin Call static website, its runtime image, and the Coolify / Cloudflare publication path. This is a source review, dependency scan, browser check, and deployment review; it is not a full audit of the Coolify host or Cloudflare account.

## Findings and changes

| Finding | Resolution |
| --- | --- |
| No browser security headers | Strict CSP without inline scripts/styles or third-party resources; nosniff, frame denial, referrer and permissions policies, and HSTS. Public HTTP redirects to a fixed HTTPS origin. `no-transform` prevents Cloudflare analytics injection without weakening CSP. |
| Mutable, vulnerable Caddy/Alpine runtime image | Replaced with a Go 1.27.2 standard-library server in a scratch image. Builder is pinned by SHA-256 digest. Initial Grype scan reported 49 package/advisory matches, including critical matches; this was a dependency inventory, not a finding that all were exploitable. Final runtime scan: **zero matches**, with no vulnerability suppressions. |
| Shared network with private services | Dedicated Docker network with no other application members, loopback-only host port 8793; Cloudflare Tunnel supplies public HTTPS. |
| Unneeded process privileges | UID/GID 65534, all capabilities dropped, no-new-privileges, read-only root filesystem, no volumes, bounded memory/CPU/processes. |
| Risk of publishing deployment files | Only `public/` assets are embedded. The host filesystem, source, Compose configuration, and credentials cannot be served. No directory listing or dotfiles. |

## Verification

- Grype **0.120.1**, official release checksum verified; database built **2026-10-10 06:30:01 UTC**. Final image built with **Go 1.27.2**; `go vet ./...` passed.
- All 16 timeline entries, search, category filters, comparisons, deep links, and mobile layout passed Chromium checks. No script errors, CSP violations, or third-party requests.
- Malicious query parameters and search strings did not execute markup or produce script URLs. Dynamic historical text is HTML-escaped; query years are selected from an allowlist.
- Dotfiles, source/configuration files, traversal probes, and directory requests returned 404. POST, PUT, PATCH, DELETE, OPTIONS, and TRACE returned 405 at the origin.
- Authored source review and credential-pattern checks found no application secrets. The app uses no cookies, tracking, external fonts, login, user uploads, database, or API.
- Request-header, read, write, and idle timeouts and a 16 KiB header limit constrain slow or oversized requests. Cloudflare terminates public TLS; the origin accepts HTTP only on its loopback mapping.

The dedicated bridge permits outbound connections. Docker 29 suppresses published host ports on an internal-only network, so this deployment uses a regular bridge with loopback-only publication. The app has no proxy or user-controlled outbound request feature. Network isolation here means no shared network with other applications; it is not an egress firewall.

## Maintenance

Repeat the image scan and browser checks after runtime or source updates. Pin a newly patched builder digest when Go publishes security fixes. A zero-match scan only describes the database and image at review time; it does not establish absence of unknown vulnerabilities. Cloudflare, Docker, the host OS, and Coolify need their own ongoing updates.

Rollback: restore the previous application commit in Coolify, or remove the hostname's Cloudflare DNS/tunnel rule through `home-tf`. Retired files on docker-server are preserved; the old Podman service is stopped.
