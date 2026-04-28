import os
import google.generativeai as genai

api_key = "AIzaSyAXFt8G-aKLRxl7zQXvXH67lHuz30L1q3M"
genai.configure(api_key=api_key)

try:
    models = genai.list_models()
    print("Available models:")
    for m in models:
        print(f"- {m.name} (Supported methods: {m.supported_generation_methods})")
except Exception as e:
    print(f"Error listing models: {e}")
