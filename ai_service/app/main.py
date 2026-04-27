import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import analyze_routes, document_routes, image_routes, json_routes
from dotenv import load_dotenv
load_dotenv()

app = FastAPI(title="AI Service Backend")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("ALLOWED_ORIGIN"),
        os.getenv("KEY_ORIGIN"),
    ],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Register routes
app.include_router(document_routes.router)
app.include_router(json_routes.router)
app.include_router(image_routes.router)
app.include_router(analyze_routes.router)


