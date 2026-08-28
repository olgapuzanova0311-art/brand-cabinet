from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database import Base, engine, run_startup_migrations
from app.routers import admin, auth, me, orders, products

Base.metadata.create_all(bind=engine)
run_startup_migrations()

app = FastAPI(title="Brand Cabinet API")

app.mount("/static", StaticFiles(directory=Path(__file__).parent / "static"), name="static")

# TODO: перед продакшеном сузить allow_origins до конкретного домена фронтенда
# (например, https://your-frontend.up.railway.app) вместо "*".
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(me.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(admin.router)


@app.get("/")
def health_check():
    return {"status": "ok", "service": "brand-cabinet-api"}
