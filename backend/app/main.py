from fastapi import FastAPI


app = FastAPI(
    title="Pramaan",
    version="0.1.0",
    description="Instant Transcript & Migration Verification System",
)


@app.get("/")
async def root():
    return {
        "message": "Pramaan API is running",
        "version": "0.1.0",
    }


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "Pramaan Backend",
    }