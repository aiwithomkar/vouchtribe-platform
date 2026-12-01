"""Apply the application schema to a disposable, socket-only PostgreSQL instance."""
from pathlib import Path
import subprocess
import tempfile

MIGRATIONS = Path(__file__).resolve().parents[1] / "supabase" / "migrations"
AUTH_STUBS = """
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE ROLE service_role;
CREATE SCHEMA storage;
CREATE TABLE storage.buckets(id text PRIMARY KEY, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
CREATE TABLE storage.objects(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bucket_id text, name text);
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
CREATE SCHEMA auth;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid STABLE LANGUAGE sql AS 'SELECT null::uuid';
CREATE FUNCTION auth.role() RETURNS text STABLE LANGUAGE sql AS 'SELECT current_user::text';
"""
CHECK_VIEW = """
SELECT NOT EXISTS (
  SELECT 1 FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'public_reviews'
    AND column_name IN ('reviewer_id','evidence_urls')
) AND has_table_privilege('anon', 'public.public_reviews', 'SELECT')
  AND pg_get_viewdef('public.public_reviews'::regclass) LIKE '%approved%'
  AND EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'evidence' AND NOT public AND file_size_limit = 5242880);
"""


def check():
    files = sorted(MIGRATIONS.glob("*.sql"))
    if not files:
        raise RuntimeError("No migration files found")
    with tempfile.TemporaryDirectory(prefix="vouch-pg-", dir="/tmp") as folder:
        data = str(Path(folder) / "database")
        subprocess.run(["initdb", "-D", data, "-U", "schema_test", "--no-locale"], check=True, stdout=subprocess.DEVNULL)
        control = ["pg_ctl", "-D", data, "-w"]
        subprocess.run(control + ["-l", str(Path(folder) / "server.log"),
                       "-o", f"-k {folder} -h '' -p 54886", "start"], check=True)
        try:
            client = ["psql", "-X", "-q", "-h", folder, "-p", "54886", "-U", "schema_test",
                      "-d", "postgres", "-v", "ON_ERROR_STOP=1"]
            subprocess.run(client, input=AUTH_STUBS, text=True, check=True)
            for migration in files:
                subprocess.run(client + ["-f", str(migration)], check=True)
            scenario = MIGRATIONS.parents[1] / "tests" / "review_visibility.sql"
            subprocess.run(client + ["-f", str(scenario)], check=True)
            result = subprocess.check_output(client + ["-Atc", CHECK_VIEW], text=True)
            if result.strip() != "t":
                raise RuntimeError("Unexpected public review projection")
        finally:
            subprocess.run(control + ["-m", "fast", "stop"], check=True)
    print(f"Applied {len(files)} migrations and verified the public review projection.")


if __name__ == "__main__":
    check()
