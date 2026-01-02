'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import DocumentSearch from '@/components/DocumentSearch';
import FieldInput from '@/components/FieldInput';
import DocumentDisplay from '@/components/DocumentDisplay';
import ChatBot from '@/components/ChatBot';
import { PinContainer } from '@/components/ui/3d-pin';

export default function Home() {
  const [step, setStep] = useState<'search' | 'fields' | 'result'>('search');
  const [documentType, setDocumentType] = useState('');
  const [requiredFields, setRequiredFields] = useState<string[]>([]);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [generatedDocument, setGeneratedDocument] = useState('');

  const handleDocumentSelect = (type: string, fields: string[]) => {
    setDocumentType(type);
    setRequiredFields(fields);
    setStep('fields');
  };

  const handleFieldsSubmit = async (values: Record<string, string>) => {
    setFieldValues(values);
    // Generate document
    try {
      const response = await fetch('http://localhost:8000/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          document_type: documentType,
          fields: values,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(errorData.detail || `HTTP ${response.status}: Failed to generate document`);
      }

      const data = await response.json();
      if (!data.document) {
        throw new Error('No document returned from server');
      }
      setGeneratedDocument(data.document);
      setStep('result');
    } catch (error) {
      console.error('Error generating document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate document. Please try again.';
      alert(`Error: ${errorMessage}`);
    }
  };

  const handleReset = () => {
    setStep('search');
    setDocumentType('');
    setRequiredFields([]);
    setFieldValues({});
    setGeneratedDocument('');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 relative overflow-x-hidden">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-blue-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-700 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">LegalDocs</h1>
                <p className="text-xs text-slate-600">AI-Powered Document Generator</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#how-it-works" className="text-slate-700 hover:text-blue-700 font-medium transition-colors">How It Works</a>
              <a href="#features" className="text-slate-700 hover:text-blue-700 font-medium transition-colors">Features</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Document Generator Section */}
      <div id="document-generator" className="container mx-auto px-4 py-12 relative z-10">

        <div className="max-w-5xl mx-auto">
          {/* Title Section */}
          <div className="text-center mb-12">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-bold text-slate-900 mb-4"
            >
              Generate Legal Documents
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-slate-600 max-w-2xl mx-auto"
            >
              Create professional legal documents in minutes using AI-powered templates
            </motion.p>
          </div>

          {/* Progress Indicator */}
          <div className="mb-10">
            <div className="flex items-center justify-center space-x-2 md:space-x-4">
              {['search', 'fields', 'result'].map((s, index) => {
                const isActive = step === s;
                const isCompleted = index < ['search', 'fields', 'result'].indexOf(step);
                return (
                  <motion.div
                    key={s}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ 
                      opacity: isActive || isCompleted ? 1 : 0.4, 
                      scale: isActive ? 1.1 : 1 
                    }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center"
                  >
                    <div className="relative">
                      <div
                        className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center font-bold text-lg shadow-lg transition-all duration-300 ${
                          isActive
                            ? 'bg-blue-700 text-white ring-4 ring-blue-200'
                            : isCompleted
                            ? 'bg-blue-800 text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {isCompleted ? (
                          <motion.svg
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </motion.svg>
                        ) : (
                          index + 1
                        )}
                      </div>
                      {isActive && (
                        <motion.div
                          className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-20"
                          initial={{ scale: 1 }}
                          animate={{ scale: 1.5 }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        />
                      )}
                    </div>
                    {index < 2 && (
                      <div className="relative w-16 md:w-24 h-1 mx-2">
                        <div className="absolute inset-0 bg-slate-200 rounded-full overflow-hidden" />
                        <motion.div
                          className={`absolute inset-y-0 left-0 rounded-full ${
                            isCompleted ? 'bg-blue-800' : 'bg-slate-200'
                          }`}
                          initial={{ width: 0 }}
                          animate={{ width: isCompleted ? '100%' : '0%' }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
            <div className="flex justify-center space-x-16 md:space-x-28 mt-4">
              {['Search', 'Fill Fields', 'Result'].map((label, index) => (
                <motion.span
                  key={label}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`text-sm font-medium ${
                    step === ['search', 'fields', 'result'][index]
                      ? 'text-blue-700 font-bold'
                      : index < ['search', 'fields', 'result'].indexOf(step)
                      ? 'text-slate-700'
                      : 'text-slate-500'
                  }`}
                >
                  {label}
                </motion.span>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {step === 'search' && (
              <DocumentSearch onSelect={handleDocumentSelect} />
            )}
            {step === 'fields' && (
              <FieldInput
                documentType={documentType}
                fields={requiredFields}
                onSubmit={handleFieldsSubmit}
                onBack={() => setStep('search')}
              />
            )}
            {step === 'result' && (
              <DocumentDisplay
                document={generatedDocument}
                documentType={documentType}
                onReset={handleReset}
              />
            )}
          </motion.div>
        </div>
      </div>

      {/* ChatBot */}
      <ChatBot />

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-gradient-to-b from-white to-slate-50 py-20 mt-20 border-t-2 border-blue-200">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-slate-900">How It Works</h2>
            <p className="text-xl text-slate-700 max-w-2xl mx-auto">
              A simple 3-step process to generate professional legal documents using AI
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="h-[25rem] w-full flex items-center justify-center">
              <PinContainer
                title="Step 1"
                containerClassName="w-full h-full"
              >
                <div className="flex basis-full flex-col p-6 tracking-tight text-slate-900 w-full h-full bg-white border-2 border-blue-200 rounded-2xl shadow-lg">
                  <h3 className="max-w-xs !pb-2 !m-0 font-bold text-2xl text-slate-900">
                    Search Document Type
                  </h3>
                  <div className="text-base !m-0 !p-0 font-normal">
                    <span className="text-slate-700">
                      Enter the type of legal document you need (e.g., "shareholders agreement", "lease deed"). 
                      Our AI analyzes your legal document database using semantic search to find relevant templates.
                    </span>
                  </div>
                  <div className="flex flex-1 w-full rounded-lg mt-4 bg-blue-700" />
                </div>
              </PinContainer>
            </div>

            <div className="h-[25rem] w-full flex items-center justify-center">
              <PinContainer
                title="Step 2"
                containerClassName="w-full h-full"
              >
                <div className="flex basis-full flex-col p-6 tracking-tight text-slate-900 w-full h-full bg-white border-2 border-blue-200 rounded-2xl shadow-lg">
                  <h3 className="max-w-xs !pb-2 !m-0 font-bold text-2xl text-slate-900">
                    Fill Required Fields
                  </h3>
                  <div className="text-base !m-0 !p-0 font-normal">
                    <span className="text-slate-700">
                      AI automatically extracts and displays the required fields for your document type. 
                      Simply fill in the information like parties involved, dates, amounts, and other details.
                    </span>
                  </div>
                  <div className="flex flex-1 w-full rounded-lg mt-4 bg-blue-700" />
                </div>
              </PinContainer>
            </div>

            <div className="h-[25rem] w-full flex items-center justify-center">
              <PinContainer
                title="Step 3"
                containerClassName="w-full h-full"
              >
                <div className="flex basis-full flex-col p-6 tracking-tight text-slate-900 w-full h-full bg-white border-2 border-blue-200 rounded-2xl shadow-lg">
                  <h3 className="max-w-xs !pb-2 !m-0 font-bold text-2xl text-slate-900">
                    Generate & Download
                  </h3>
                  <div className="text-base !m-0 !p-0 font-normal">
                    <span className="text-slate-700">
                      Our AI generates a complete, professional legal document based on your inputs and our legal templates. 
                      Download as PDF or TXT, or copy to clipboard.
                    </span>
                  </div>
                  <div className="flex flex-1 w-full rounded-lg mt-4 bg-blue-700" />
                </div>
              </PinContainer>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="bg-white p-8 rounded-2xl border-2 border-blue-200 shadow-lg"
          >
            <h3 className="text-2xl font-bold mb-4 text-center text-slate-900">Technology Behind It</h3>
            <div className="grid md:grid-cols-2 gap-6 text-slate-700">
              <div>
                <h4 className="font-bold text-blue-900 mb-2">Semantic Search (FAISS)</h4>
                <p className="text-sm">
                  Uses vector embeddings to find the most relevant legal document templates from our database of 35+ legal documents.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-blue-900 mb-2">AI Generation (Google Gemini)</h4>
                <p className="text-sm">
                  Powered by Google's Gemini AI to extract required fields and generate complete legal documents with proper formatting.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-blue-900 mb-2">RAG Architecture</h4>
                <p className="text-sm">
                  Retrieval-Augmented Generation combines semantic search with AI to provide accurate, context-aware document generation.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-blue-900 mb-2">Chatbot Assistant</h4>
                <p className="text-sm">
                  Get instant answers about document types, required fields, and legal terminology using our AI-powered chatbot.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
