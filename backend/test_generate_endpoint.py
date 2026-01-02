"""Test the generate endpoint directly"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from services.document_service import DocumentService

print("Testing document generation...")
print("=" * 60)

try:
    print("1. Initializing service...")
    service = DocumentService()
    print("   [OK] Service initialized")
    
    print("\n2. Testing document generation...")
    test_fields = {
        "Parties Involved": "Alice Johnson and Bob Smith",
        "Date": "January 1, 2025",
        "Subject Matter": "Partnership Agreement"
    }
    
    result = service.generate_document("Shareholders Agreement", test_fields)
    
    print(f"   [OK] Document generated successfully!")
    print(f"   Length: {len(result)} characters")
    print(f"\n   Preview:\n{result[:300]}...")
    
except Exception as e:
    import traceback
    print(f"\n   [FAIL] Error occurred:")
    print(f"   {str(e)}")
    print(f"\n   Full traceback:")
    traceback.print_exc()

