FROM node:24-alpine

WORKDIR /usr/app

RUN npm i -g pnpm

COPY ./ ./

RUN pnpm i

# RUN pnpm build

# RUN chmod +x ./scripts/db_migrate_run.sh

ENTRYPOINT ["sh", "./scripts/db_migrate_run.sh"]

CMD [ "pnpm", "dev" ]