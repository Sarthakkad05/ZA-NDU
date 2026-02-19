'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RiskBadge } from '@/components/ui/risk-badge';
import { AnalysisResult } from '@/types';
import { copyToClipboard, downloadJSON } from '@/lib/vcf-parser';

interface ResultsDisplayProps {
  result: AnalysisResult;
  className?: string;
}

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function CollapsibleSection({ title, children, defaultOpen = false }: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 text-left bg-white/50 dark:bg-gray-800/50 hover:bg-white/70 dark:hover:bg-gray-800/70 transition-colors flex items-center justify-between"
      >
        <h3 className="font-medium text-gray-900 dark:text-white text-lg">
          {title}
        </h3>
        <div className="flex items-center space-x-2">
          {isOpen ? (
            <ChevronDown className="h-5 w-5 text-gray-500" />
          ) : (
            <ChevronRight className="h-5 w-5 text-gray-500" />
          )}
        </div>
      </button>
      {isOpen && (
        <div className="px-6 py-4 bg-white/30 dark:bg-gray-800/30 border-t border-gray-200 dark:border-gray-700">
          {children}
        </div>
      )}
    </div>
  );
}

export function ResultsDisplay({ result, className }: ResultsDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyJSON = async () => {
    try {
      await copyToClipboard(JSON.stringify(result, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy JSON:', error);
    }
  };

  const handleDownloadJSON = () => {
    downloadJSON(result, `pharmaguard-analysis-${result.patientId}.json`);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 dark:text-red-400';
      case 'high': return 'text-orange-600 dark:text-orange-400';
      case 'moderate': return 'text-yellow-600 dark:text-yellow-400';
      case 'low': return 'text-blue-600 dark:text-blue-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <div className={className}>
      <div className="space-y-6">
        {/* Header with Risk Badge */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Analysis Results
          </h2>
          <div className="inline-block">
            <RiskBadge 
              riskLabel={result.riskAssessment.riskLabel} 
              size="lg"
              className="text-lg px-6 py-3"
            />
          </div>
        </div>

        {/* Summary Card */}
        <Card className="bg-white/50 backdrop-blur-sm dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-xl flex items-center justify-between">
              <span>Analysis Summary</span>
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleCopyJSON}
                  className="text-sm"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  {copied ? 'Copied!' : 'Copy JSON'}
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleDownloadJSON}
                  className="text-sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <p className="text-sm text-blue-600 dark:text-blue-400">Patient ID</p>
                <p className="font-medium text-blue-900 dark:text-blue-100">{result.patientId}</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                <p className="text-sm text-purple-600 dark:text-purple-400">Drug Analyzed</p>
                <p className="font-medium text-purple-900 dark:text-purple-100">{result.drug}</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <p className="text-sm text-green-600 dark:text-green-400">Analysis Date</p>
                <p className="font-medium text-green-900 dark:text-green-100">
                  {new Date(result.timestamp).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                <p className="text-sm text-orange-600 dark:text-orange-400">Confidence Score</p>
                <p className="font-medium text-orange-900 dark:text-orange-100">
                  {(result.riskAssessment.confidenceScore * 100).toFixed(1)}%
                </p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">Severity Level</p>
                <p className={`font-medium ${getSeverityColor(result.riskAssessment.severity)}`}>
                  {result.riskAssessment.severity.charAt(0).toUpperCase() + result.riskAssessment.severity.slice(1)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Results */}
        <div className="space-y-4">
          <CollapsibleSection title="Risk Assessment" defaultOpen={true}>
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-1">Risk Level</h4>
                <RiskBadge riskLabel={result.riskAssessment.riskLabel} size="md" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-1">Confidence Score</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  {(result.riskAssessment.confidenceScore * 100).toFixed(1)}% confidence
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-1">Severity</h4>
                <p className={getSeverityColor(result.riskAssessment.severity)}>
                  {result.riskAssessment.severity.charAt(0).toUpperCase() + result.riskAssessment.severity.slice(1)}
                </p>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Pharmacogenomic Profile">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">Primary Gene</h4>
                  <p className="text-gray-700 dark:text-gray-300">{result.pharmacogenomicProfile.primaryGene}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">Phenotype</h4>
                  <p className="text-gray-700 dark:text-gray-300">{result.pharmacogenomicProfile.phenotype}</p>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Diplotype</h4>
                <p className="text-gray-700 dark:text-gray-300 font-mono bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded">
                  {result.pharmacogenomicProfile.diplotype}
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Detected Variants</h4>
                {result.pharmacogenomicProfile.detectedVariants.length > 0 ? (
                  <div className="space-y-2">
                    {result.pharmacogenomicProfile.detectedVariants.map((variant, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <span className="text-gray-500">Gene:</span>
                            <span className="font-medium ml-1">{variant.gene}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Chr:</span>
                            <span className="font-medium ml-1">{variant.chromosome}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Pos:</span>
                            <span className="font-medium ml-1">{variant.position.toLocaleString()}</span>
                          </div>
                          {variant.rsid && (
                            <div>
                              <span className="text-gray-500">rsID:</span>
                              <span className="font-medium ml-1">{variant.rsid}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No pharmacogenomic variants detected</p>
                )}
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Clinical Recommendation">
            <div className="space-y-3">
              {result.clinicalRecommendation.dosageAdjustment && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">Dosage Adjustment</h4>
                  <p className="text-gray-700 dark:text-gray-300">{result.clinicalRecommendation.dosageAdjustment}</p>
                </div>
              )}
              {result.clinicalRecommendation.monitoringRequirements && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">Monitoring Requirements</h4>
                  <p className="text-gray-700 dark:text-gray-300">{result.clinicalRecommendation.monitoringRequirements}</p>
                </div>
              )}
              {result.clinicalRecommendation.alternativeTherapies && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">Alternative Therapies</h4>
                  <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1">
                    {result.clinicalRecommendation.alternativeTherapies.map((therapy, index) => (
                      <li key={index}>{therapy}</li>
                    ))}
                  </ul>
                </div>
              )}
              {result.clinicalRecommendation.specialConsiderations && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">Special Considerations</h4>
                  <p className="text-gray-700 dark:text-gray-300">{result.clinicalRecommendation.specialConsiderations}</p>
                </div>
              )}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="AI Explanation">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Summary</h4>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {result.llmGeneratedExplanation.summary}
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Biological Mechanism</h4>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {result.llmGeneratedExplanation.mechanism}
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Recommendation Rationale</h4>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {result.llmGeneratedExplanation.recommendationRationale}
                </p>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Quality Metrics">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {result.qualityMetrics.totalVariantsParsed}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Total Variants</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {result.qualityMetrics.pharmacogenomicVariantsDetected}
                </p>
                <p className="text-blue-600 dark:text-blue-400">PGx Variants</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {result.qualityMetrics.vcfParsingSuccess ? '✓' : '✗'}
                </p>
                <p className="text-green-600 dark:text-green-400">Parsing Success</p>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </div>
    </div>
  );
}