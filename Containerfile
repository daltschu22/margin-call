FROM docker.io/library/golang:1.27.2-alpine@sha256:3b15ba438c60ab8fabe5fee3b11025c0049e358b31feff384648f11fc8e335f8 AS build
WORKDIR /build
COPY go.mod main.go ./
COPY public/ ./public/
RUN CGO_ENABLED=0 go vet ./... && CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /site .

FROM scratch
COPY --from=build /site /site
USER 65534:65534
EXPOSE 8080
ENTRYPOINT ["/site"]
