'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';

interface FieldInputProps {
  documentType: string;
  fields: string[];
  onSubmit: (values: Record<string, string>) => void;
  onBack: () => void;
}

export default function FieldInput({
  documentType,
  fields,
  onSubmit,
  onBack,
}: FieldInputProps) {
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate that all fields are filled
    const emptyFields = fields.filter(field => !fieldValues[field]?.trim());
    if (emptyFields.length > 0) {
      alert(`Please fill in all fields. Missing: ${emptyFields.join(', ')}`);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(fieldValues);
    } catch (error) {
      console.error('Submit error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    setFieldValues((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl shadow-xl p-8 md:p-10 border-2 border-blue-200 backdrop-blur-sm"
    >
      <div className="mb-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-blue-700 mb-6 transition-all hover:gap-3 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Search
        </motion.button>
        <h2 className="text-4xl font-extrabold text-slate-900 mb-3">
          Fill in the Details
        </h2>
        <p className="text-slate-600 text-lg">
          Please provide the following information for your{' '}
          <span className="font-bold text-blue-700">
            {documentType}
          </span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {fields.map((field, index) => (
          <motion.div
            key={field}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">
              {field}
            </label>
            {field.toLowerCase().includes('description') ||
            field.toLowerCase().includes('details') ||
            field.toLowerCase().includes('address') ? (
              <textarea
                value={fieldValues[field] || ''}
                onChange={(e) => handleFieldChange(field, e.target.value)}
                rows={4}
                className="w-full px-5 py-4 border-2 border-slate-300 rounded-2xl focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 resize-none transition-all"
                placeholder={`Enter ${field.toLowerCase()}`}
                required
              />
            ) : (
              <input
                type="text"
                value={fieldValues[field] || ''}
                onChange={(e) => handleFieldChange(field, e.target.value)}
                className="w-full px-5 py-4 border-2 border-slate-300 rounded-2xl focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                placeholder={`Enter ${field.toLowerCase()}`}
                required
              />
            )}
          </motion.div>
        ))}

        <motion.button
          type="submit"
          whileHover={{ scale: 1.02, boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)" }}
          whileTap={{ scale: 0.98 }}
          disabled={isSubmitting}
          className="w-full py-5 bg-blue-700 text-white rounded-2xl font-bold text-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg transition-all mt-8"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating Document...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Generate Document
            </>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
}

