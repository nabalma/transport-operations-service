# Étape 1 : Construction Angular
ARG NODE_VERSION=lts
FROM node:${NODE_VERSION}-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Étape 2 : Serveur web
FROM nginx:alpine

COPY --from=builder /app/dist/transport-operations/browser/ /usr/share/nginx/html/

EXPOSE 80