import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { VCFParser } from '@/lib/vcf-parser';
import { RiskEngine } from '@/lib/risk-engine';
import { AIExplainer } from '@/lib/ai-explainer';
import { 
  generatePatientId, 
  getCurrentTimestamp 
} from '@/lib/vcf-parser';
import { AnalysisRequest, AnalysisResult } from '@/types';

const analysisSchema = z.object({
  drug: z.string().min(1, 'Drug name is required'),
  vcfContent: z.string().min(1, 'VCF content is required')
});

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: AnalysisRequest = await request.json();
    
    // Validate input
    const validatedData = analysisSchema.parse(body);
    
    const { drug, vcfContent } = validatedData;
    
    // Initialize components
    const parser = new VCFParser(vcfContent);
    const riskEngine = new RiskEngine();
    const aiExplainer = new AIExplainer();
    
    // Parse VCF file
    const { metadata, variants } = parser.parse();
    
    // Extract pharmacogenomic genes
    const detectedVariants = parser.extractPharmacogenomicGenes();
    const detectedGenes = [...new Set(detectedVariants.map(v => v.gene))];
    
    // Assess risk
    const { riskAssessment, pharmacogenomicProfile, clinicalRecommendation } = 
      riskEngine.assessRisk(drug, detectedVariants);
    
    // Generate AI explanation
    const llmGeneratedExplanation = await aiExplainer.generateExplanation(
      drug,
      detectedGenes,
      riskAssessment.riskLabel
    );
    
    // Get quality metrics
    const qualityMetrics = parser.getQualityMetrics();
    
    // Construct response
    const result: AnalysisResult = {
      patientId: generatePatientId(),
      drug: drug.toUpperCase(),
      timestamp: getCurrentTimestamp(),
      riskAssessment,
      pharmacogenomicProfile,
      clinicalRecommendation,
      llmGeneratedExplanation,
      qualityMetrics: {
        vcfParsingSuccess: qualityMetrics.parsingSuccess,
        totalVariantsParsed: qualityMetrics.totalVariants,
        pharmacogenomicVariantsDetected: qualityMetrics.pharmacogenomicVariants
      }
    };
    
    return NextResponse.json(result, { status: 200 });
    
  } catch (error) {
    console.error('Analysis API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'Validation failed',
          details: error.issues
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'PharmaGuard API - POST /api/analyze to submit analysis',
    endpoints: {
      'POST /api/analyze': 'Submit VCF analysis with drug name'
    }
  });
}