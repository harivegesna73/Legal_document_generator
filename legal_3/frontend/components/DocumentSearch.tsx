'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Loader2 } from 'lucide-react';

interface DocumentSearchProps {
  onSelect: (documentType: string, fields: string[]) => void;
}

export default function DocumentSearch({ onSelect }: DocumentSearchProps) {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      // Automatically get required fields from the query
      // Backend will process chunks internally and return clean fields
      const response = await fetch('http://localhost:8000/api/required-fields', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: query.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(errorData.detail || 'Failed to get required fields');
      }

      const data = await response.json();
      
      // Directly go to fields step - no selection needed
      onSelect(data.document_type, data.required_fields);
    } catch (error) {
      console.error('Error getting fields:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process your request. Please try again.';
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl shadow-xl p-8 md:p-10 border-2 border-blue-200 backdrop-blur-sm"
    >
      <div className="mb-8">
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl font-extrabold text-slate-900 mb-3"
        >
          What document do you need?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-600 text-lg"
        >
          Enter the type of legal document you want to create
        </motion.p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative group">
          <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-700 w-5 h-5 transition-colors" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="e.g., shareholders agreement, lease deed, power of attorney..."
            className="w-full pl-14 pr-4 py-5 border-2 border-slate-300 rounded-2xl focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 text-lg transition-all"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)" }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSearch}
          disabled={isLoading}
          className="px-8 py-5 bg-blue-700 text-white rounded-2xl font-bold hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg transition-all"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Continue
            </>
          )}
        </motion.button>
      </div>

      {isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 text-center p-6 bg-blue-50 rounded-2xl border-2 border-blue-200"
        >
          <div className="inline-flex items-center gap-3 text-blue-900 mb-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-lg font-semibold">Analyzing document requirements...</span>
          </div>
          <p className="text-slate-600 text-sm">
            AI is processing your request and extracting required fields
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}

