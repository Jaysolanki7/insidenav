from contextlib import asynccontextmanager
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.db import connect_db, disconnect_db
from app.config.env import settings
from app.controllers.health_controller import get_root
from app.routes.router import api_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    connect_db()
    yield
    disconnect_db()


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_api_route("/", get_root, methods=["GET"], tags=["Root"])
app.include_router(api_router, prefix=settings.API_V1_STR)


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=False,
    )
