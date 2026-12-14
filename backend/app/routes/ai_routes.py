from fastapi import APIRouter, UploadFile, File, Form
from app.services.ai_prescription import AIPrescriptionService
from app.services.ai_translation import TranslationService
from app.schemas.prescription import TranslationRequest
router = APIRouter()

# @router.post("/analyze-text/")
# async def analyze_text(text: str = Form(...)):
#     """
#     Analyze medical text using AI.
#     """
#     result = await ai_service.analyze_medical_text(text)
#     return {"result": result}

# @router.post("/analyze_symptoms/")
# async def analyze_symptoms(text: str = Form(...)):
#     """
#     Analyze medical text using AI.
#     """
#     result = await ai_service.analyze_patient_symtoms_text(text)
#     return {"result": result}
ai_service = AIPrescriptionService()
translator = TranslationService()
@router.get("/prescription/")
async def ai_prediction(text: str):
    """
    Analyze medical text using AI.
    """
    result = ai_service.create_prescription(text)
    return {"result": result}

@router.post("/prescription/translate")
def translate_text(request: TranslationRequest):
    translated_text = translator.translate(
        text=request.line,
        src_lang=request.source_lang,
        tgt_lang=request.target_lang
    )
    return {"translated_text": translated_text}
# @router.post("/analyze-image/")
# async def analyze_image(file: UploadFile = File(...)):
#     """
#     Analyze a medical image using AI.
#     """
#     # Save the uploaded file temporarily
#     temp_path = f"/tmp/{file.filename}"
#     with open(temp_path, "wb") as f:
#         f.write(await file.read())
#     result = await ai_service.analyze_medical_image(temp_path)
#     return {"result": result}