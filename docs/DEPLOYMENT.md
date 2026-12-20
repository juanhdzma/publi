# Deployment

Publi ships as one image: a Node build stage produces `dist/`, an nginx stage serves it on port 8080 as a non-root user (`nginx-unprivileged`).

## Pipeline

A push to `main` (or a manual run of the `build` workflow) does the following in `.github/workflows/build.yml`:

1. `npm ci`, `npm run check`, `npm test`.
2. Builds the image with `SITE_URL=${{ vars.SITE_URL }}` and pushes `ghcr.io/<owner>/publi:latest` plus a short-SHA tag.
3. Portainer pulls `latest` on the server.

Pushing is deploying: there is no approval step.

## SITE_URL

`SITE_URL` sets the absolute URLs baked into the HTML at build time: `og:image`, `<link rel="canonical">`, the sitemap, the RSS feed and `robots.txt`. It does not affect routing.

- The Dockerfile fails when `SITE_URL` is empty.
- In CI it is read from a GitHub repository variable (not a secret): Settings, Secrets and variables, Actions, Variables, `SITE_URL`.
- The variable does not exist yet, so the image build in CI fails until it is created.

## Compose

`docker-compose.yml` is meant for the server:

```yaml
services:
  publi:
    image: ghcr.io/juanhdzma/publi:latest
    container_name: publi
    restart: unless-stopped
```

It publishes no ports on purpose. nginx listens on 8080 inside the container, so the Cloudflare Tunnel connector (`cloudflared`) on the same Docker network reaches it at `http://publi:8080`. In the home server the stack joins only `public_network`, next to `cloudflared`.

The image has a healthcheck that requests `http://127.0.0.1/` every 30 seconds.

## Running the image locally

```sh
docker build -t publi --build-arg SITE_URL=http://localhost:8002 .
docker run -d --name publi -p 8002:80 publi
```

Wait for the healthcheck before testing:

```sh
until [ "$(docker inspect publi --format '{{.State.Health.Status}}')" != "starting" ]; do sleep 2; done
```

## Upgrading

Merge to `main`, let the workflow finish, then redeploy the stack in Portainer so it pulls the new `latest`. There is no state to migrate or back up: the site is regenerated from the repo.

## Pending

- TLS and internet exposure of the home server. Not needed while it is LAN-only.
