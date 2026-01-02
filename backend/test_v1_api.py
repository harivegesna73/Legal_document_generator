"""Test v1 API explicitly"""
import os
import sys
import warnings
warnings.filterwarnings('ignore')

from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parent / ".env")

# Fix encoding
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')

import google.generativeai as genai

api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise RuntimeError(
        "Missing GOOGLE_API_KEY. Set it before running this script, e.g.\n"
        "  export GOOGLE_API_KEY=\"...\""
    )

print("Testing with explicit API configuration...")
print("=" * 60)

# Try different configuration methods
configs = [
    ("Default", lambda: genai.configure(api_key=api_key)),
    ("With transport", lambda: genai.configure(api_key=api_key, transport='rest')),
]

for config_name, config_func in configs:
    print(f"\n{config_name} configuration:")
    try:
        config_func()
        print("  [OK] Configured")
        
        # Try gemini-pro
        try:
            model = genai.GenerativeModel("gemini-pro")
            response = model.generate_content("Hello")
            print(f"  [OK] gemini-pro WORKS!")
            print(f"  Response: {response.text[:50]}")
            break
        except Exception as e:
            error = str(e)
            print(f"  [FAIL] gemini-pro: {error[:150]}")
            if "v1beta" in error:
                print("  -> Still using v1beta API")
    except Exception as e:
        print(f"  [FAIL] Config failed: {e}")

print("\n" + "=" * 60)
print("Checking what models are actually available...")

try:
    genai.configure(api_key=api_key)
    models = genai.list_models()
    print("\nAvailable models with generateContent:")
    count = 0
    for model in models:
        if 'generateContent' in model.supported_generation_methods:
            model_name = model.name.split('/')[-1]
            print(f"  - {model.name}")
            count += 1
            if count >= 10:  # Limit output
                break
except Exception as e:
    print(f"Error: {e}")

