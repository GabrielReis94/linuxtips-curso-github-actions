# syntax=docker/dockerfile:1

FROM node:20-alpine AS deps
WORKDIR /app
# Token opcional para pacotes privados do GitHub Packages (passado pelo pipeline).
# Fica apenas neste estágio, não vai para a imagem final.
ARG GH_PACKAGES_TOKEN
COPY package.json package-lock.json ./
RUN if [ -n "$GH_PACKAGES_TOKEN" ]; then \
      echo "//npm.pkg.github.com/:_authToken=${GH_PACKAGES_TOKEN}" > .npmrc; \
    fi \
 && npm ci --omit=dev \
 && rm -f .npmrc

FROM node:20-alpine
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "src/server.js"]
