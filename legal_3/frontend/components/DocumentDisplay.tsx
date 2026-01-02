'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Copy, Check, RotateCcw, FileText } from 'lucide-react';

interface DocumentDisplayProps {
  document: string;
  documentType: string;
  onReset: () => void;
}

export default function DocumentDisplay({
  document,
  documentType,
  onReset,
}: DocumentDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(document);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([document], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = `${documentType.replace(/\s+/g, '_')}.txt`;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = async () => {
    try {
      // Dynamic import to avoid SSR issues
      const { jsPDF } = await import('jspdf');
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Set font
      pdf.setFontSize(12);
      
      // Split document into lines and add to PDF
      const lines = document.split('\n');
      const pageHeight = pdf.internal.pageSize.height;
      const pageWidth = pdf.internal.pageSize.width;
      const margin = 20;
      const lineHeight = 7;
      let y = margin;

      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text(documentType, pageWidth / 2, y, { align: 'center' });
      y += lineHeight * 2;
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');

      for (const line of lines) {
        // Check if we need a new page
        if (y > pageHeight - margin) {
          pdf.addPage();
          y = margin;
        }

        // Handle long lines by wrapping
        const maxWidth = pageWidth - 2 * margin;
        const wrappedLines = pdf.splitTextToSize(line, maxWidth);
        
        for (const wrappedLine of wrappedLines) {
          if (y > pageHeight - margin) {
            pdf.addPage();
            y = margin;
          }
          pdf.text(wrappedLine, margin, y);
          y += lineHeight;
        }
      }

      // Save the PDF
      pdf.save(`${documentType.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Downloading as text file instead.');
      handleDownloadTxt();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl shadow-xl p-8 md:p-10 border-2 border-blue-200 backdrop-blur-sm"
    >
      <div className="mb-8">
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="inline-block mb-4"
        >
          <h2 className="text-4xl font-extrabold text-slate-900 mb-3">
            ✓ Document Generated!
          </h2>
        </motion.div>
        <p className="text-slate-600 text-lg">
          Your <span className="font-bold text-blue-700">{documentType}</span>{' '}
          has been generated successfully
        </p>
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)" }}
          whileTap={{ scale: 0.95 }}
          onClick={handleCopy}
          className="flex items-center gap-2 px-6 py-3 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 shadow-lg transition-all"
        >
          {copied ? (
            <>
              <Check className="w-5 h-5" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-5 h-5" />
              Copy
            </>
          )}
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)" }}
          whileTap={{ scale: 0.95 }}
          onClick={handleDownloadPDF}
          className="flex items-center gap-2 px-6 py-3 bg-slate-700 text-white rounded-xl font-bold hover:bg-slate-800 shadow-lg transition-all"
        >
          <FileText className="w-5 h-5" />
          Download PDF
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)" }}
          whileTap={{ scale: 0.95 }}
          onClick={handleDownloadTxt}
          className="flex items-center gap-2 px-6 py-3 bg-slate-600 text-white rounded-xl font-bold hover:bg-slate-700 shadow-lg transition-all"
        >
          <Download className="w-5 h-5" />
          Download TXT
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onReset}
          className="flex items-center gap-2 px-6 py-3 bg-slate-500 text-white rounded-xl font-bold hover:bg-slate-600 shadow-lg transition-all"
        >
          <RotateCcw className="w-5 h-5" />
          Create New
        </motion.button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-blue-50 to-slate-50 rounded-2xl p-6 md:p-8 border-2 border-blue-200 shadow-inner"
      >
        <div className="prose max-w-none">
          <pre className="whitespace-pre-wrap font-mono text-sm text-slate-800 leading-relaxed bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            {document}
          </pre>
        </div>
      </motion.div>
    </motion.div>
  );
}

