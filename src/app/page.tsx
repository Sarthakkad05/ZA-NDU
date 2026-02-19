'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { DrugSelector } from '@/components/DrugSelector';
import { ResultsDisplay } from '@/components/ResultsDisplay';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Dna, 
  Zap, 
  Shield, 
  Activity,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { AnalysisResult } from '@/types';

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedDrug, setSelectedDrug] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
    if (!file) {
      setAnalysisResult(null);
      setError(null);
    }
  };

  const handleDrugSelect = (drug: string) => {
    setSelectedDrug(drug);
    setAnalysisResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || !selectedDrug) {
      setError('Please select both a VCF file and a drug');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Read file content
      const fileContent = await selectedFile.text();
      
      // Send to API
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          drug: selectedDrug,
          vcfContent: fileContent,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Analysis failed');
      }

      const result: AnalysisResult = await response.json();
      setAnalysisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setSelectedDrug('');
    setAnalysisResult(null);
    setError(null);
  };

  const canAnalyze = selectedFile && selectedDrug && !isLoading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Dna className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">PharmaGuard</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">AI Precision Medicine Risk Analyzer</p>
              </div>
            </div>
            <Badge variant="secondary" className="text-sm">
              <Shield className="h-3 w-3 mr-1" />
              Clinical Decision Support
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {analysisResult ? (
          // Results View
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                Analysis Results
              </h2>
              <Button 
                onClick={handleReset}
                variant="outline"
                className="flex items-center space-x-2"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Analyze Another</span>
              </Button>
            </div>
            <ResultsDisplay result={analysisResult} />
          </div>
        ) : (
          // Input View
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                AI-Powered Pharmacogenomic Analysis
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Upload a patient's VCF file and select a medication to receive personalized 
                pharmacogenomic risk assessment and clinical recommendations.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* File Upload Card */}
              <Card className="bg-white/70 backdrop-blur-sm dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-xl">
                    <Activity className="h-5 w-5 text-blue-500" />
                    <span>Genetic Data</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <FileUpload onFileSelect={handleFileSelect} />
                  {selectedFile && (
                    <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                        <span className="text-green-800 dark:text-green-200 font-medium">
                          File ready for analysis
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Drug Selection Card */}
              <Card className="bg-white/70 backdrop-blur-sm dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-xl">
                    <Zap className="h-5 w-5 text-purple-500" />
                    <span>Medication</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <DrugSelector onDrugChange={handleDrugSelect} />
                  {selectedDrug && (
                    <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                        <span className="text-purple-800 dark:text-purple-200 font-medium">
                          {selectedDrug} selected
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Action Section */}
            <div className="text-center">
              {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-red-800 dark:text-red-200">{error}</p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={handleAnalyze}
                  disabled={!canAnalyze}
                  size="lg"
                  className="px-8 py-3 text-lg min-w-[200px] bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Dna className="h-5 w-5 mr-2" />
                      Analyze Risk
                    </>
                  )}
                </Button>
                
                <Button
                  onClick={handleReset}
                  variant="outline"
                  size="lg"
                  className="px-8 py-3 text-lg"
                >
                  <RotateCcw className="h-5 w-5 mr-2" />
                  Reset
                </Button>
              </div>

              {selectedFile && selectedDrug && !isLoading && (
                <p className="mt-4 text-green-600 dark:text-green-400 font-medium">
                  Ready to analyze {selectedDrug} with {selectedFile.name}
                </p>
              )}
            </div>

            {/* Features Section */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-white/50 backdrop-blur-sm dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Dna className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Precision Medicine
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Personalized drug recommendations based on genetic variants
                </p>
              </div>

              <div className="text-center p-6 bg-white/50 backdrop-blur-sm dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <Zap className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  AI-Powered Insights
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Advanced algorithms provide clinical explanations and recommendations
                </p>
              </div>

              <div className="text-center p-6 bg-white/50 backdrop-blur-sm dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Clinical Safety
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Evidence-based risk assessment to prevent adverse drug reactions
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
