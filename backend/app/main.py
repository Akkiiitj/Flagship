from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import patient_routes, doctor_routes, appointment_routes, medical_record_routes, log_routes, prescription_routes
from app.middleware.logging_middleware import LoggingMiddleware
from app.core.logger import api_logger
from uvicorn.middleware.proxy_headers import ProxyHeadersMiddleware
# from app.services.maya_assistant import MayaAssistant
app = FastAPI(title="EHR System API")
# maya_assistant = MayaAssistant()
# Configure CORS

# @app.on_event("startup")
# def on_startup():
#     maya_assistant.connect()

# @app.on_event("shutdown")
# def on_shutdown():
#     maya_assistant.disconnect()

app.add_middleware(ProxyHeadersMiddleware, trusted_hosts="*")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add logging middleware
app.add_middleware(LoggingMiddleware)

# Include routers
app.include_router(patient_routes.router, prefix="/patients", tags=["patients"])
app.include_router(doctor_routes.router, prefix="/doctors", tags=["doctors"])
app.include_router(appointment_routes.router, prefix="/appointments", tags=["appointments"])
app.include_router(prescription_routes.router, prefix="/prescription", tags=["prescription"])
app.include_router(medical_record_routes.router, prefix="/medical-records", tags=["medical-records"])
app.include_router(log_routes.router, prefix="/logs", tags=["logs"])
#app.include_router(ai_routes.router, prefix="/ai", tags=["ai"])
# app.include_router(voice.router, prefix="/voice", tags=["Voice"])


@app.on_event("startup")
async def startup_event():
    api_logger.info("Application startup")

@app.on_event("shutdown")
async def shutdown_event():
    api_logger.info("Application shutdown")

@app.get("/")
def read_root():
    return {"message": "Welcome to the EHR System API"}

@app.get("/health", include_in_schema=False)
@app.get("/health/")
def health_check():
    return {"status": "healthy"}

@app.get("/healthz", include_in_schema=False)
@app.get("/healthz/")
async def healthz():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 