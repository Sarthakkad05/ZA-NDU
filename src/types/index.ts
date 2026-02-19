export interface PharmacogenomicGene {
  symbol: string;
  fullName: string;
  description: string;
}

export interface DetectedVariant {
  chromosome: string;
  position: number;
  reference: string;
  alternate: string;
  gene: string;
  rsid?: string;
}

export interface PharmacogenomicProfile {
  primaryGene: string;
  diplotype: string;
  phenotype: 'PM' | 'IM' | 'NM' | 'RM' | 'URM' | 'Unknown';
  detectedVariants: DetectedVariant[];
}

export interface RiskAssessment {
  riskLabel: 'Safe' | 'Adjust Dosage' | 'Toxic' | 'Ineffective' | 'Unknown';
  confidenceScore: number; // 0-1
  severity: 'none' | 'low' | 'moderate' | 'high' | 'critical';
}

export interface ClinicalRecommendation {
  dosageAdjustment?: string;
  monitoringRequirements?: string;
  alternativeTherapies?: string[];
  specialConsiderations?: string;
}

export interface LLMExplanation {
  summary: string;
  mechanism: string;
  recommendationRationale: string;
}

export interface QualityMetrics {
  vcfParsingSuccess: boolean;
  totalVariantsParsed: number;
  pharmacogenomicVariantsDetected: number;
}

export interface AnalysisResult {
  patientId: string;
  drug: string;
  timestamp: string;
  riskAssessment: RiskAssessment;
  pharmacogenomicProfile: PharmacogenomicProfile;
  clinicalRecommendation: ClinicalRecommendation;
  llmGeneratedExplanation: LLMExplanation;
  qualityMetrics: QualityMetrics;
}

export interface VCFMetadata {
  fileFormat: string;
  fileDate?: string;
  source?: string;
  reference?: string;
  contig?: string[];
  infoFields?: Record<string, string>;
}

export interface VCFFormat {
  chrom: string;
  pos: number;
  id: string;
  ref: string;
  alt: string;
  qual: number;
  filter: string;
  info: string;
  format?: string;
  samples?: Record<string, string>;
}

export interface AnalysisRequest {
  drug: string;
  vcfContent: string;
}

export const PHARMACOGENOMIC_GENES: PharmacogenomicGene[] = [
  {
    symbol: 'CYP2D6',
    fullName: 'Cytochrome P450 Family 2 Subfamily D Member 6',
    description: 'Metabolizes approximately 25% of clinically used drugs including codeine'
  },
  {
    symbol: 'CYP2C19',
    fullName: 'Cytochrome P450 Family 2 Subfamily C Member 19',
    description: 'Metabolizes proton pump inhibitors, antidepressants, and clopidogrel'
  },
  {
    symbol: 'CYP2C9',
    fullName: 'Cytochrome P450 Family 2 Subfamily C Member 9',
    description: 'Metabolizes warfarin, NSAIDs, and oral hypoglycemic agents'
  },
  {
    symbol: 'SLCO1B1',
    fullName: 'Solute Carrier Organic Anion Transporter Family Member 1B1',
    description: 'Transports statins like simvastatin into hepatocytes'
  },
  {
    symbol: 'TPMT',
    fullName: 'Thiopurine S-Methyltransferase',
    description: 'Metabolizes thiopurine drugs like azathioprine'
  },
  {
    symbol: 'DPYD',
    fullName: 'Dihydropyrimidine Dehydrogenase',
    description: 'Metabolizes fluoropyrimidine drugs like fluorouracil'
  }
];

export const SUPPORTED_DRUGS = [
  'CODEINE',
  'WARFARIN',
  'CLOPIDOGREL',
  'SIMVASTATIN',
  'AZATHIOPRINE',
  'FLUOROURACIL'
];

export const RISK_RULES: Record<string, Record<string, {
  riskLabel: RiskAssessment['riskLabel'];
  confidenceScore: number;
  severity: RiskAssessment['severity'];
  explanation: string;
}>> = {
  CLOPIDOGREL: {
    CYP2C19: {
      riskLabel: 'Ineffective',
      confidenceScore: 0.95,
      severity: 'high',
      explanation: 'CYP2C19 poor metabolizers have reduced activation of clopidogrel to its active form'
    }
  },
  CODEINE: {
    CYP2D6: {
      riskLabel: 'Toxic',
      confidenceScore: 0.90,
      severity: 'critical',
      explanation: 'CYP2D6 ultra-rapid metabolizers convert codeine to morphine rapidly, causing toxicity'
    }
  },
  WARFARIN: {
    CYP2C9: {
      riskLabel: 'Adjust Dosage',
      confidenceScore: 0.85,
      severity: 'moderate',
      explanation: 'CYP2C9 variants require lower warfarin doses to achieve therapeutic anticoagulation'
    }
  },
  SIMVASTATIN: {
    SLCO1B1: {
      riskLabel: 'Toxic',
      confidenceScore: 0.88,
      severity: 'high',
      explanation: 'SLCO1B1 variants reduce statin uptake by liver, increasing systemic exposure and toxicity risk'
    }
  },
  AZATHIOPRINE: {
    TPMT: {
      riskLabel: 'Toxic',
      confidenceScore: 0.92,
      severity: 'critical',
      explanation: 'TPMT deficiency leads to severe myelosuppression with standard azathioprine doses'
    }
  },
  FLUOROURACIL: {
    DPYD: {
      riskLabel: 'Toxic',
      confidenceScore: 0.94,
      severity: 'critical',
      explanation: 'DPYD deficiency causes severe fluoropyrimidine toxicity due to impaired drug metabolism'
    }
  }
};