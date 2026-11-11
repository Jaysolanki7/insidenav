from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.v1.router import api_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="InsideNav - AI-Powered Indoor Building Navigation System API",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS for mobile browser and frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows local dev frontend at http://localhost:5173
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "message": "Welcome to InsideNav Indoor Navigation API",
        "health_check": f"{settings.API_V1_STR}/health",
        "documentation": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.HOST, port=settings.PORT, reload=True)
