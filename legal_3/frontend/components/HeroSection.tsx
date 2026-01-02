'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Zap, Shield, ArrowRight, Loader2 } from 'lucide-react';

interface HeroSectionProps {
  onGetStarted: () => void;
  onDocumentSelect?: (documentType: string, fields: string[]) => void;
}

export default function HeroSection({ onGetStarted, onDocumentSelect }: HeroSectionProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim() || isSearching) return;

    setIsSearching(true);
    try {
      // Scroll to generator section first
      onGetStarted();
      
      // Wait a bit for scroll animation to start
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // If onDocumentSelect is provided, fetch fields and call it
      if (onDocumentSelect) {
        const response = await fetch('http://localhost:8000/api/required-fields', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query: searchQuery.trim() }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
          throw new Error(errorData.detail || 'Failed to get required fields');
        }

        const data = await response.json();
        if (data.document_type && data.required_fields && data.required_fields.length > 0) {
          onDocumentSelect(data.document_type, data.required_fields);
        } else {
          throw new Error('No document type or fields found. Please try a different search term.');
        }
      }
    } catch (error) {
      console.error('Error getting fields:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Failed to process your request. Please try again.'}`);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="relative">
      <header className="absolute inset-x-0 top-0 z-50 w-full">
        <div className="px-4 mx-auto sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <div className="flex-shrink-0">
              <a href="#" title="" className="flex">
                <div className="flex items-center gap-2">
                  <FileText className="w-8 h-8 text-blue-900" />
                  <span className="text-xl font-bold text-blue-900">LegalDocs</span>
                </div>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex p-2 text-black transition-all duration-200 rounded-md lg:hidden focus:bg-gray-100 hover:bg-gray-100"
            >
              {!isMenuOpen ? (
                <svg className="block w-6 h-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
              ) : (
                <svg className="block w-6 h-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>

            <div className={`${isMenuOpen ? 'flex' : 'hidden'} absolute top-16 left-0 right-0 bg-white border-2 border-blue-200 lg:relative lg:top-0 lg:border-0 flex-col lg:flex-row lg:ml-auto lg:flex lg:items-center lg:justify-center lg:space-x-10 p-4 lg:p-0 shadow-lg lg:shadow-none`}>
              <a href="#how-it-works" title="" className="text-base font-semibold text-slate-700 transition-all duration-200 hover:text-blue-700 py-2 lg:py-0">How It Works</a>
              <a href="#features" title="" className="text-base font-semibold text-slate-700 transition-all duration-200 hover:text-blue-700 py-2 lg:py-0">Features</a>
              <button
                onClick={onGetStarted}
                className="inline-flex items-center justify-center px-5 py-2.5 text-base font-semibold transition-all duration-200 rounded-full bg-blue-700 text-white hover:bg-blue-800 focus:bg-blue-800 mt-2 lg:mt-0 shadow-lg"
                role="button"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-br from-slate-50 to-blue-50 overflow-hidden pt-16 lg:pt-0">
        <div className="flex flex-col lg:flex-row lg:items-stretch lg:min-h-[800px]">
          {/* Image Section - Left Side */}
          <div className="relative w-full overflow-hidden lg:order-1 h-96 lg:h-auto lg:w-5/12">
            <div className="absolute inset-0">
              <img
                className="object-cover w-full h-full"
                src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=1200&fit=crop&q=80"
                alt="Professional working on legal documents"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
            
            {/* Stats Overlay - Bottom Left */}
            <div className="absolute bottom-0 left-0 z-10">
              <div className="p-4 sm:p-6 lg:p-8">
                <div className="flex items-center">
                  <svg className="w-10 h-10 text-blue-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                  </svg>
                  <h2 className="font-bold text-white text-7xl ml-2.5">35+</h2>
                </div>
                <p className="max-w-xs mt-1.5 text-xl text-white">
                  Legal document templates ready to use
                </p>
              </div>
            </div>
          </div>

          {/* Content Section - Right Side */}
          <div className="relative flex items-center justify-center w-full lg:order-2 lg:w-7/12">
            <div className="relative px-4 pt-24 pb-16 text-center sm:px-6 md:px-24 2xl:px-32 lg:py-24 lg:text-left">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-4xl font-bold text-slate-900 sm:text-6xl xl:text-8xl"
              >
                Get it done.<br />
                Fast, Easy.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="mt-8 text-xl text-gray-700"
              >
                We help you to make your legal document creation easier. Build professional legal documents with AI assistance.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="max-w-xl mx-auto mt-8 lg:mx-0 lg:mt-12"
              >
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchQuery.trim() && !isSearching) {
                      handleSearch();
                    }
                  }}
                  className="max-w-xl mx-auto bg-white lg:mx-0 sm:bg-transparent rounded-xl"
                >
                  <div className="p-4 sm:p-2 sm:bg-white sm:border-2 sm:border-blue-200 sm:rounded-full sm:focus-within:border-blue-600 sm:focus-within:ring-2 sm:focus-within:ring-blue-200 shadow-lg">
                    <div className="flex flex-col items-start sm:flex-row">
                      <div className="flex-1 w-full min-w-0">
                        <div className="relative text-slate-400 focus-within:text-slate-600">
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Enter document type to get started"
                            className="block w-full px-4 py-4 text-base text-center text-slate-900 placeholder-slate-500 transition-all duration-200 border-transparent rounded-full sm:text-left focus:border-transparent focus:ring-0 caret-blue-600"
                            disabled={isSearching}
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={!searchQuery.trim() || isSearching}
                        className="inline-flex items-center justify-center w-full px-4 py-4 mt-4 font-semibold text-white transition-all duration-200 bg-blue-700 border border-transparent rounded-full sm:w-auto sm:ml-4 sm:mt-0 hover:bg-blue-800 focus:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                      >
                        {isSearching ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin mr-2" />
                            Processing...
                          </>
                        ) : (
                          'Get Started'
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="flex flex-wrap items-center justify-center gap-6 mt-12 lg:justify-start"
              >
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-blue-700" />
                  <span className="text-sm font-semibold text-slate-700">AI-Powered</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-700" />
                  <span className="text-sm font-semibold text-slate-700">Secure & Private</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-700" />
                  <span className="text-sm font-semibold text-slate-700">35+ Templates</span>
                </div>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="mt-8 text-base text-gray-600"
              >
                Instant access. No credit card required.
              </motion.p>
            </div>

            {/* Circular Text Element - Right Edge */}
            <div className="absolute right-0 z-10 -bottom-16 lg:top-24 lg:-left-20 hidden lg:block">
              <div className="w-32 h-32 md:w-40 md:h-40 border-2 border-blue-700 rounded-full flex items-center justify-center bg-white shadow-lg">
                <span className="text-xs font-bold text-blue-900 px-2 text-center">LEGAL DOCUMENTS</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

