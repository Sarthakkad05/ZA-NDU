import { 
  RiskAssessment, 
  PharmacogenomicProfile, 
  ClinicalRecommendation, 
  DetectedVariant,
  RISK_RULES,
  SUPPORTED_DRUGS
} from '@/types';

export class RiskEngine {
  public assessRisk(drug: string, detectedVariants: DetectedVariant[]): {
    riskAssessment: RiskAssessment;
    pharmacogenomicProfile: PharmacogenomicProfile;
    clinicalRecommendation: ClinicalRecommendation;
  } {
    const drugUpper = drug.toUpperCase().trim();
    
    // Check if drug is supported
    const isSupported = SUPPORTED_DRUGS.includes(drugUpper);
    
    if (!isSupported) {
      return this.getUnknownDrugAssessment(drugUpper);
    }

    // Extract unique genes from detected variants
    const detectedGenes = [...new Set(detectedVariants.map(v => v.gene))];
    
    // Check for known drug-gene interactions
    const drugRules = RISK_RULES[drugUpper];
    
    if (drugRules) {
      for (const gene of detectedGenes) {
        if (drugRules[gene]) {
          const rule = drugRules[gene];
          return {
            riskAssessment: {
              riskLabel: rule.riskLabel,
              confidenceScore: rule.confidenceScore,
              severity: rule.severity
            },
            pharmacogenomicProfile: this.createPharmacogenomicProfile(gene, detectedVariants),
            clinicalRecommendation: this.generateRecommendation(drugUpper, gene, rule.riskLabel)
          };
        }
      }
    }

    // No specific interaction found - check if any pharmacogenomic variants detected
    if (detectedGenes.length > 0) {
      return {
        riskAssessment: {
          riskLabel: 'Unknown',
          confidenceScore: 0.3,
          severity: 'none'
        },
        pharmacogenomicProfile: this.createPharmacogenomicProfile(
          detectedGenes[0], 
          detectedVariants
        ),
        clinicalRecommendation: {
          specialConsiderations: 'Pharmacogenomic variants detected but no established clinical guidelines for this drug-gene combination'
        }
      };
    }

    // No pharmacogenomic variants detected
    return {
      riskAssessment: {
        riskLabel: 'Safe',
        confidenceScore: 0.8,
        severity: 'none'
      },
      pharmacogenomicProfile: {
        primaryGene: 'None',
        diplotype: 'N/A',
        phenotype: 'Unknown',
        detectedVariants: []
      },
      clinicalRecommendation: {
        specialConsiderations: 'No pharmacogenomic variants detected. Standard dosing recommended.'
      }
    };
  }

  private getUnknownDrugAssessment(drug: string): {
    riskAssessment: RiskAssessment;
    pharmacogenomicProfile: PharmacogenomicProfile;
    clinicalRecommendation: ClinicalRecommendation;
  } {
    return {
      riskAssessment: {
        riskLabel: 'Unknown',
        confidenceScore: 0.1,
        severity: 'none'
      },
      pharmacogenomicProfile: {
        primaryGene: 'N/A',
        diplotype: 'N/A',
        phenotype: 'Unknown',
        detectedVariants: []
      },
      clinicalRecommendation: {
        specialConsiderations: `No established pharmacogenomic guidelines for ${drug}. Standard clinical practice recommended.`
      }
    };
  }

  private createPharmacogenomicProfile(
    primaryGene: string, 
    detectedVariants: DetectedVariant[]
  ): PharmacogenomicProfile {
    return {
      primaryGene,
      diplotype: this.inferDiplotype(primaryGene, detectedVariants),
      phenotype: this.inferPhenotype(primaryGene),
      detectedVariants: detectedVariants.filter(v => v.gene === primaryGene)
    };
  }

  private inferDiplotype(gene: string, variants: DetectedVariant[]): string {
    // Simplified diplotype inference - in real implementation this would be more complex
    const geneVariants = variants.filter(v => v.gene === gene);
    if (geneVariants.length === 0) return 'Unknown';
    
    // For demo purposes, return a placeholder diplotype
    return '*1/*2'; // This would be determined by actual genotype analysis
  }

  private inferPhenotype(gene: string): PharmacogenomicProfile['phenotype'] {
    // Simplified phenotype inference
    // In real implementation, this would be based on specific variants
    const phenotypes: PharmacogenomicProfile['phenotype'][] = ['NM', 'IM', 'PM', 'RM', 'URM'];
    return phenotypes[Math.floor(Math.random() * phenotypes.length)] || 'Unknown';
  }

  private generateRecommendation(
    drug: string, 
    gene: string, 
    riskLabel: RiskAssessment['riskLabel']
  ): ClinicalRecommendation {
    const baseRecommendation: ClinicalRecommendation = {
      specialConsiderations: `Drug-gene interaction detected: ${drug} + ${gene}`
    };

    switch (riskLabel) {
      case 'Toxic':
        return {
          ...baseRecommendation,
          dosageAdjustment: 'Significant dose reduction required or consider alternative therapy',
          monitoringRequirements: 'Frequent monitoring of drug levels and clinical response',
          alternativeTherapies: this.getAlternativeTherapies(drug)
        };
      
      case 'Ineffective':
        return {
          ...baseRecommendation,
          dosageAdjustment: 'Standard dose unlikely to be effective',
          alternativeTherapies: this.getAlternativeTherapies(drug),
          specialConsiderations: 'Consider alternative therapeutic options'
        };
      
      case 'Adjust Dosage':
        return {
          ...baseRecommendation,
          dosageAdjustment: 'Dose adjustment required based on genotype',
          monitoringRequirements: 'Monitor therapeutic response and adjust dose accordingly'
        };
      
      case 'Safe':
        return {
          ...baseRecommendation,
          specialConsiderations: 'No significant pharmacogenomic concerns identified'
        };
      
      default:
        return baseRecommendation;
    }
  }

  private getAlternativeTherapies(drug: string): string[] {
    const alternatives: Record<string, string[]> = {
      'CLOPIDOGREL': ['Ticagrelor', 'Prasugrel'],
      'CODEINE': ['Morphine', 'Oxycodone', 'Tramadol'],
      'WARFARIN': ['Direct oral anticoagulants (DOACs)'],
      'SIMVASTATIN': ['Atorvastatin', 'Rosuvastatin'],
      'AZATHIOPRINE': ['Mycophenolate mofetil', '6-MP'],
      'FLUOROURACIL': ['Capecitabine', 'Other chemotherapy agents']
    };

    return alternatives[drug] || ['Consult clinical pharmacology guidelines'];
  }

  public getRiskExplanation(
    drug: string, 
    riskLabel: RiskAssessment['riskLabel']
  ): string {
    const explanations: Record<string, Record<string, string>> = {
      'CLOPIDOGREL': {
        'Ineffective': 'CYP2C19 poor metabolizers have reduced activation of clopidogrel to its active form, leading to decreased antiplatelet effect',
        'Safe': 'Normal CYP2C19 metabolism expected, standard dosing appropriate'
      },
      'CODEINE': {
        'Toxic': 'CYP2D6 ultra-rapid metabolizers convert codeine to morphine rapidly, causing opioid toxicity',
        'Safe': 'Normal CYP2D6 metabolism expected, standard dosing appropriate'
      },
      'WARFARIN': {
        'Adjust Dosage': 'CYP2C9 variants require lower warfarin doses to achieve therapeutic anticoagulation',
        'Safe': 'Normal CYP2C9 metabolism expected'
      },
      'SIMVASTATIN': {
        'Toxic': 'SLCO1B1 variants reduce statin uptake by liver, increasing systemic exposure and toxicity risk',
        'Safe': 'Normal SLCO1B1 function expected, standard dosing appropriate'
      },
      'AZATHIOPRINE': {
        'Toxic': 'TPMT deficiency leads to severe myelosuppression with standard azathioprine doses',
        'Safe': 'Normal TPMT activity expected'
      },
      'FLUOROURACIL': {
        'Toxic': 'DPYD deficiency causes severe fluoropyrimidine toxicity due to impaired drug metabolism',
        'Safe': 'Normal DPYD function expected'
      }
    };

    return explanations[drug]?.[riskLabel] || 'No specific explanation available for this combination.';
  }
}