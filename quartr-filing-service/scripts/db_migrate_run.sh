#!/bin/sh

echo ">>> Set up DB Migration before container starts <<<"

echo "PG_HOST=${PG_HOST}"
echo "PG_PORT=${PG_PORT}"
echo "PG_USER=${PG_USER}"
echo "PG_PASS=${PG_PASS}"
echo "PG_DB_NAME=${PG_DB_NAME}"

# Constrcut the db url

export DATABASE_URL="postgres://${PG_USER}:${PG_PASS}@${PG_HOST}:${PG_PORT}/${PG_DB_NAME}"

# output connection url to verify
echo "DATABASE_URL=${DATABASE_URL}"

# Wait for pg to be ready
until nc -z -v -w30 ${PG_HOST} ${PG_PORT}; do
  echo "Waiting for db to be ready..."
  sleep 2
done

npx node-pg-migrate up

echo ">>> DB migration work done <<<"

# make sure everything after this entry point script will run
exec "$@"