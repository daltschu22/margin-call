# Margin Call crisis atlas

Interactive, sourced histories of the 15 years named in John Tuld’s speech and the implied 2007–2009 crisis. Static HTML, CSS, and JavaScript; all assets are local.

Public website: https://margin-call.daltschu.com

## Run

```sh
docker compose up --build -d
```

Open http://127.0.0.1:8793. Coolify uses this same Compose file. Cloudflare Tunnel routes the public hostname to that loopback origin. The container has no writable volumes, secrets, added capabilities, or shared application network. A small Go standard-library server embeds only the public assets. The runtime image contains one executable, with no shell, package manager, admin endpoint, or OS packages.

Infrastructure lives in `daltschu22/home-tf`, root `coolify/margin-call`, and its Cloudflare stack. GitHub pushes to `main` deploy through the existing Coolify GitHub App.

Font licenses are included in `public/assets/fonts`; historical sources and the photograph credit appear on the website.
