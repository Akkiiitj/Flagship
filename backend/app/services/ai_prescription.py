from transformers import pipeline

class AIPrescriptionService:
    def __init__(self):
        self.model = "SumayyaAli/tiny-llama-1.1b-chat-medical"
        self.pipe = pipeline("text-generation", model=self.model)

    def create_prescription(self, symptoms: str) -> str:
        prompt = (
            "You are a medical assistant. Given the following patient symptoms, "
            "suggest a safe, standard prescription (medicine names, dosages , when to take them and for how many days). "
            "If symptoms are unclear or dangerous, advise to consult a doctor. "
            f" Symptoms: {symptoms}\nPrescription:"
        )

        result = self.pipe(
            prompt,
            max_new_tokens=100,
            do_sample=True,
            temperature=0.7,
            return_full_text=False  # Optional, depending on output style
        )

        return result[0]["generated_text"].strip()
