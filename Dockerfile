FROM node:18

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN mkdir -p uploads offers

EXPOSE 3000

CMD ["npm", "start"]

