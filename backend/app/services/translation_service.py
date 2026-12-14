from googletrans import Translator
from typing import Dict, List

translator = Translator()

async def translate_text(text: str, target_language: str) -> str:
    """
    Translate text to the target language using Google Translate API.
    
    Args:
        text (str): The text to translate
        target_language (str): The target language code (e.g., 'es', 'fr', 'hi')
        
    Returns:
        str: The translated text
    """
    try:
        translation = translator.translate(text, dest=target_language)
        return translation.text
    except Exception as e:
        raise Exception(f"Translation failed: {str(e)}")

def get_supported_languages() -> List[Dict[str, str]]:
    """
    Get a list of supported languages with their codes and names.
    
    Returns:
        List[Dict[str, str]]: List of dictionaries containing language codes and names
    """
    languages = [
        {"code": "en", "name": "English"},
        {"code": "es", "name": "Spanish"},
        {"code": "fr", "name": "French"},
        {"code": "de", "name": "German"},
        {"code": "it", "name": "Italian"},
        {"code": "pt", "name": "Portuguese"},
        {"code": "ru", "name": "Russian"},
        {"code": "hi", "name": "Hindi"},
        {"code": "zh", "name": "Chinese"},
        {"code": "ja", "name": "Japanese"},
        {"code": "ar", "name": "Arabic"},
        {"code": "bn", "name": "Bengali"},
        {"code": "pa", "name": "Punjabi"},
        {"code": "ta", "name": "Tamil"},
        {"code": "te", "name": "Telugu"},
        {"code": "ml", "name": "Malayalam"},
        {"code": "kn", "name": "Kannada"},
    ]
    return languages 