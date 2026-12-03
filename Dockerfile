FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends unzip ca-certificates && rm -rf /var/lib/apt/lists/*
COPY mini-battle-arena-development.zip /tmp/source.zip
RUN unzip -q /tmp/source.zip -d /app && rm /tmp/source.zip && npm install
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
RUN npm run build
CMD ["npm", "start"]
