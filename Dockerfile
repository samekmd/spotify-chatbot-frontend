# Imagem simples para o frontend (Vite + React)
FROM node:22-alpine

WORKDIR /app

# Instala as dependências primeiro para aproveitar o cache de camadas
COPY package*.json ./
RUN npm install

# Copia o restante do código
COPY . .

# Porta padrão do dev server do Vite
EXPOSE 5173

# --host expõe o servidor para fora do container (0.0.0.0)
CMD ["npm", "run", "dev", "--", "--host"]
