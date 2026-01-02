"""Test script to diagnose Gemini API issues"""
import os
import sys
import warnings
warnings.filterwarnings('ignore')

from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parent / ".env")

# Fix Windows console encoding
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

import google.generativeai as genai

# Get API key
api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise RuntimeError(
        "Missing GOOGLE_API_KEY. Set it before running this script, e.g.\n"
        "  export GOOGLE_API_KEY=\"...\""
    )

print("=" * 60)
print("Gemini API Diagnostic Test")
print("=" * 60)
print(f"\nSDK Version: {genai.__version__ if hasattr(genai, '__version__') else 'Unknown'}")
print(f"API Key: {api_key[:20]}...{api_key[-10:] if len(api_key) > 30 else ''}\n")

# Configure
try:
    genai.configure(api_key=api_key)
    print("[OK] Configuration successful")
except Exception as e:
    print(f"[FAIL] Configuration failed: {e}")
    sys.exit(1)

# Test models
test_models = ["gemini-pro", "gemini-1.5-pro", "gemini-1.5-flash"]
test_prompt = "Say hello in one sentence."

print("\n" + "=" * 60)
print("Testing Model Access")
print("=" * 60)

for model_name in test_models:
    print(f"\n📝 Testing: {model_name}")
    try:
        # Try creating model
        model = genai.GenerativeModel(model_name)
        print(f"  [OK] Model created successfully")
        
        # Try generating content
        response = model.generate_content(test_prompt)
        if response and response.text:
            print(f"  [OK] Generate content successful")
            print(f"  Response: {response.text[:100]}...")
        else:
            print(f"  [WARN] No response text")
            
    except Exception as e:
        error_msg = str(e)
        print(f"  [FAIL] ERROR: {error_msg[:200]}")
        
        # Check for specific error patterns
        if "404" in error_msg:
            print(f"  -> Issue: 404 Not Found - Model name or API version issue")
        elif "v1beta" in error_msg:
            print(f"  -> Issue: Using v1beta API - Need v1 API")
        elif "permission" in error_msg.lower() or "403" in error_msg:
            print(f"  -> Issue: API key permission problem")
        elif "quota" in error_msg.lower() or "429" in error_msg:
            print(f"  -> Issue: API quota exceeded")

print("\n" + "=" * 60)
print("Checking Available Models")
print("=" * 60)

try:
    models = genai.list_models()
    print(f"\nFound {len(list(models))} total models")
    
    working_models = []
    for model in models:
        if 'generateContent' in model.supported_generation_methods:
            model_name = model.name.split('/')[-1]
            working_models.append(model_name)
            if model_name in ["gemini-pro", "gemini-1.5-pro", "gemini-1.5-flash"]:
                print(f"  [OK] {model_name} - Available")
    
    print(f"\n[OK] Total working models: {len(working_models)}")
    
except Exception as e:
    print(f"[FAIL] Failed to list models: {e}")

print("\n" + "=" * 60)
print("Test Complete")
print("=" * 60)

