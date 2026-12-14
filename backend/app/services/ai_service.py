from transformers import pipeline
import tensorflow as tf
from PIL import Image
import numpy as np
import os
from app.core.config import settings

from huggingface_hub import InferenceClient

client = InferenceClient(token=settings.HF_TOKEN)


# Initialize text analysis pipeline
text_analyzer = pipeline(
    "text-classification",
    model="microsoft/BiomedNLP-PubMedBERT-base-uncased-abstract-fulltext"
)

# Load medical image analysis model
image_model = tf.keras.applications.EfficientNetB0(
    weights='imagenet',
    include_top=True
)
# initialize prescription generator
# generator = pipeline(
#     "text-generation",
#     model= settings.AI_MODEL, # "mistralai/Mistral-7B-Instruct-v0.2",
#     device_map="auto",  # Uncomment if running locally with enough resources
#     use_auth_token=True # Uncomment if using a private model or API
# )

async def analyze_patient_symtoms_text(text: str) -> str:
    try:
        prompt = (
            "You are a medical assistant. Given the following patient symptoms, "
            "suggest a safe, standard prescription (medicine names, dosages, and advice). "
            "If symptoms are unclear or dangerous, advise to consult a doctor. "
            f"Symptoms: {text}\nPrescription:"
        )
        response = client.text_generation(
            model="google/flan-t5-large", #settings.AI_MODEL,
            prompt=prompt,
            max_new_tokens=128,
            temperature=0.7
        )
        print(response)
        # result = generator(prompt, max_length=256, do_sample=True, temperature=0.7)
        # return result[0]['generated_text'].split("Prescription:")[-1].strip()
        return response
    except Exception as e:
            return f"Error in text analysis: {str(e)}"

async def analyze_medical_text(text: str) -> str:
    """
    Analyze medical text using AI to provide insights and recommendations.
    """
    try:
        # Perform text classification
        result = text_analyzer(text)
        
        # Generate analysis based on classification
        analysis = f"AI Analysis:\n"
        analysis += f"Classification: {result[0]['label']} (Confidence: {result[0]['score']:.2f})\n\n"
        
        print(result)
        
        # Add recommendations based on the analysis
        if "disease" in result[0]['label'].lower():
            analysis += "Recommendations:\n"
            analysis += "- Consider further diagnostic tests\n"
            analysis += "- Review patient's medical history\n"
            analysis += "- Schedule follow-up appointment\n"
        elif "treatment" in result[0]['label'].lower():
            analysis += "Treatment Suggestions:\n"
            analysis += "- Monitor patient's response to treatment\n"
            analysis += "- Consider alternative therapies if needed\n"
            analysis += "- Document any side effects\n"
        
        return analysis
    except Exception as e:
        return f"Error in text analysis: {str(e)}"

async def analyze_medical_image(image_path: str) -> str:
    """
    Analyze medical images using AI to detect abnormalities.
    """
    try:
        # Load and preprocess image
        img = Image.open(image_path)
        img = img.resize((224, 224))
        img_array = np.array(img)
        img_array = tf.keras.applications.efficientnet.preprocess_input(img_array)
        img_array = np.expand_dims(img_array, axis=0)
        
        # Make prediction
        predictions = image_model.predict(img_array)
        decoded_predictions = tf.keras.applications.efficientnet.decode_predictions(predictions, top=3)[0]
        
        # Generate analysis
        analysis = "Image Analysis Results:\n"
        for _, label, confidence in decoded_predictions:
            analysis += f"- {label}: {confidence:.2f} confidence\n"
        
        # Add medical interpretation
        analysis += "\nMedical Interpretation:\n"
        if any("abnormal" in pred[1].lower() for pred in decoded_predictions):
            analysis += "- Abnormal findings detected. Further investigation recommended.\n"
        else:
            analysis += "- No significant abnormalities detected.\n"
        
        return analysis
    except Exception as e:
        return f"Error in image analysis: {str(e)}" 