FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends unzip gzip ca-certificates && rm -rf /var/lib/apt/lists/*
COPY archive-data/ /tmp/archive-data/
RUN cat /tmp/archive-data/part-*.b64 /tmp/archive-data/tail.b64 | base64 -d | gzip -dc > /tmp/source.zip \
 && echo "41d9c1590b3b950f2750a5c4ee0d2e2ebabddb4b8a91ae587c19e941e6f0d4b2  /tmp/source.zip" | sha256sum -c - \
 && unzip -tq /tmp/source.zip \
 && unzip -q /tmp/source.zip -d /app \
 && rm -rf /tmp/source.zip /tmp/archive-data
RUN npm install
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
RUN npm run build
CMD ["npm", "start"]
