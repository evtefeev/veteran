FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json tsconfig.json ./
COPY packages/shared-types ./packages/shared-types
COPY packages/db ./packages/db
COPY apps/backend ./apps/backend

# Install dependencies and compile monorepo dependencies
RUN npm install
RUN npm run build --workspaces --if-present

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app ./
EXPOSE 4000

# Set environment
ENV PORT=4000
CMD ["npm", "run", "dev", "--workspace=apps/backend"]
