# Imagen base: Node LTS sobre Alpine (liviana, suficiente para una API Express).
FROM node:20-alpine

WORKDIR /app

# Se copian primero los manifiestos para aprovechar la cache de capas de
# Docker: si solo cambia el código fuente, no se reinstalan dependencias.
COPY package.json package-lock.json* ./
RUN npm install --omit=dev

COPY src ./src

# Usuario no privilegiado (ya incluido en la imagen oficial de Node) en vez
# de ejecutar como root dentro del contenedor.
USER node

EXPOSE 3000

CMD ["node", "src/server.js"]
