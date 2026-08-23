import os

test_database_url = os.getenv("TEST_DATABASE_URL")
if test_database_url:
    os.environ["DATABASE_URL"] = test_database_url

os.environ.setdefault("JWT_SECRET_KEY", "test-secret-that-is-at-least-thirty-two-bytes-long")
