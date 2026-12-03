# Imagem de DESENVOLVIMENTO (usada pelos serviços "api" e "web" do docker-compose.yml).
# O código é montado como volume; aqui só instalamos as dependências.
FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci

COPY . .

EXPOSE 3000 5173
CMD ["npm", "run", "dev"]
