FROM docker.io/library/caddy:2.11.7-alpine@sha256:173b26306d711395accaeba8b67afcaad2a085ccb1e6bf26010bfe8c095a5229
RUN setcap -r /usr/bin/caddy && rm -rf /usr/share/caddy /config/* /data/*
COPY Caddyfile /etc/caddy/Caddyfile
COPY public/ /srv/
USER 65534:65534
EXPOSE 8080
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
