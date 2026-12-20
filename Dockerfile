FROM node:26.15.1-alpine3.25 AS build

ARG SITE_URL
RUN test -n "$SITE_URL" || { echo "SITE_URL vacío: pásalo con --build-arg SITE_URL=https://..." >&2; exit 1; }
ENV SITE_URL=$SITE_URL

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.30.6-alpine3.24 AS runtime

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
