# Imagem base oficial do Node
FROM node:18-alpine

# Diretório de trabalho dentro do container
WORKDIR /app

# Copia package.json e package-lock.json
COPY package*.json ./

# Instala dependências
RUN npm install

# Copia o restante do código
COPY . .

# Compila TypeScript (gera dist/)
RUN npm run build

# Expõe a porta configurada
EXPOSE 3000

# Comando para iniciar o servidor
CMD ["node", "dist/server.js"]
