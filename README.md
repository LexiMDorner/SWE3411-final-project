# SWE3411-final-project
Implementation of a part of the Pocket app

## MySQL configuration

The API loads variables from the repository-root `.env` file when it starts.
Copy `.env.example` to `.env` for local development and fill in the AWS MySQL
connection values. Variables already set by the hosting environment take
precedence over values in `.env`.

- `DB_HOST`: the AWS MySQL/RDS endpoint hostname. This is required; the API does
	not silently fall back to a local database.
- `DB_PORT`: database port, usually `3306`.
- `DB_USER` and `DB_PASSWORD`: a database user and password with access to
	`pocket_db`.
- `DB_NAME`: database name; defaults to `pocket_db`.
- `DB_SSL`: set to `true` to require verified TLS for the database connection.

Keep `.env` and database credentials out of source control; `.env` is ignored by
Git. In AWS, prefer the hosting service's secret environment settings. Configure
the RDS security group to allow MySQL traffic from the backend's security group.
For a one-time import from a developer machine, allow your current IP temporarily
as well, then remove that rule.

## Create and load the database

From the repository root, use a MySQL client that can reach the AWS database.
Replace the endpoint and user placeholders; the client prompts for the
password. `--local-infile=1` is needed for the CSV import because the CSV is read
by the client and streamed to MySQL.

```sh
mysql --host=YOUR_RDS_ENDPOINT --port=3306 --user=YOUR_DB_USER -p < database/schema.sql
mysql --local-infile=1 --host=YOUR_RDS_ENDPOINT --port=3306 --user=YOUR_DB_USER -p < database/load_mock_inventory.sql
```

The import script expects `database/mock-inventory.csv` relative to the
repository root. It is intended for a fresh database; running it again adds the
inventory items again.
