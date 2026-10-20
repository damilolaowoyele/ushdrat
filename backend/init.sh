#!/bin/sh
# Any initialization commands go here
echo "Running initialization script"

set -e
# create tables
flask db upgrade

# create demo user
flask create-demo-user

flask load-lookup-data
# Run migration script
flask create-metadata

flask create-default-folders


flask load-period-types

flask load-organisation-unit-metadata

flask load-organisation-mappings

# Execute the remaining command passed as arguments to the script
exec "$@"
