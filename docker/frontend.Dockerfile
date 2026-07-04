FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json tsconfig.json ./
COPY packages/shared-types ./packages/shared-types
COPY apps/frontend ./apps/frontend

# Install dependencies and compile monorepo dependencies
RUN npm install
RUN npm run build --workspaces --if-present

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app ./
EXPOSE 3000

ENV PORT=3000
CMD ["npm", "run", "dev", "--workspace=apps/frontend"]
