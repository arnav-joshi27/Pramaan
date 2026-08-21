from fastapi import FastAPI

from app.api.credentials import router as credentials_router

app = FastAPI(
    title="Pramaan API",
    description="Instant Transcript & Migration Verification System",
    version="0.1.0",
)

app.include_router(credentials_router)


@app.get("/")
def root():
    return {
        "message": "Pramaan API is running"
    }