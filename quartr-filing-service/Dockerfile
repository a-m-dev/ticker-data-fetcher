FROM node:24-alpine

WORKDIR /usr/app

RUN npm i -g pnpm

COPY ./ ./

RUN pnpm i

RUN pnpm build

CMD [ "pnpm", "dev" ] 