FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 3010

ENV PORT=3010
ENV NODE_ENV=production

CMD ["npm", "run", "start", "--", "-p", "3010"]
