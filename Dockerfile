FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 4200
EXPOSE 3000

CMD ["sh", "-c", "npm run mock-api & npm start -- --host 0.0.0.0"]
