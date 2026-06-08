FROM node:22-bookworm-slim AS test

ARG DUCKDB_VERSION=v1.5.3

RUN apt-get update \
	&& apt-get install -y --no-install-recommends ca-certificates curl unzip bash \
	&& rm -rf /var/lib/apt/lists/*

RUN curl -fsSL "https://github.com/duckdb/duckdb/releases/download/${DUCKDB_VERSION}/duckdb_cli-linux-amd64.zip" -o /tmp/duckdb.zip \
	&& unzip /tmp/duckdb.zip -d /usr/local/bin \
	&& chmod +x /usr/local/bin/duckdb \
	&& rm /tmp/duckdb.zip

WORKDIR /app

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH

RUN corepack enable && corepack prepare pnpm@11.1.3 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/tracker/package.json packages/tracker/package.json

RUN pnpm install --frozen-lockfile --ignore-scripts

COPY . .

RUN pnpm -r prepare

RUN pnpm lint \
	&& pnpm check \
	&& pnpm build \
	&& pnpm duckdb:smoke

CMD ["pnpm", "check"]
