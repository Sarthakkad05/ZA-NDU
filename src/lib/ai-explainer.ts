import OpenAI from 'openai';
import { LLMExplanation } from '@/types';

export class AIExplainer {
  private openai: OpenAI | null = null;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({
        apiKey: apiKey,
        baseURL: process.env.OPENAI_BASE_URL || undefined
      });
    }
  }

  public async generateExplanation(
    drug: string,
    detectedGenes: string[],
    riskLabel: string
  ): Promise<LLMExplanation> {
    // If no API key is configured, return a fallback explanation
    if (!this.openai) {
      return this.getFallbackExplanation(drug, detectedGenes, riskLabel);
    }

    try {
      const prompt = this.createPrompt(drug, detectedGenes, riskLabel);
      
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a clinical pharmacogenomics expert providing patient-friendly explanations for drug-gene interactions. Provide clear, accurate, and helpful information.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      });

      const explanationText = response.choices[0]?.message?.content || '';
      return this.parseExplanation(explanationText);
    } catch (error) {
      console.error('AI explanation generation failed:', error);
      return this.getFallbackExplanation(drug, detectedGenes, riskLabel);
    }
  }

  private createPrompt(drug: string, detectedGenes: string[], riskLabel: string): string {
    return `
Generate a clinical explanation for the following pharmacogenomic finding:

Drug: ${drug}
Detected Genes: ${detectedGenes.join(', ') || 'None'}
Risk Assessment: ${riskLabel}

Please provide a structured response with exactly three sections:

1. SUMMARY: A brief 1-2 sentence overview of the clinical significance
2. MECHANISM: The biological mechanism explaining why this interaction occurs
3. RECOMMENDATION_RATIONALE: Clinical reasoning for the therapeutic recommendations

Format your response exactly as:
SUMMARY: [your summary here]
MECHANISM: [your mechanism explanation here]
RECOMMENDATION_RATIONALE: [your recommendation rationale here]

Keep explanations clear, patient-friendly, and clinically accurate.
`;
  }

  private parseExplanation(text: string): LLMExplanation {
    const summaryMatch = text.match(/SUMMARY:\s*(.*?)(?=\n(?:MECHANISM:|RECOMMENDATION_RATIONALE:)|$)/);
    const mechanismMatch = text.match(/MECHANISM:\s*(.*?)(?=\nRECOMMENDATION_RATIONALE:|$)/);
    const rationaleMatch = text.match(/RECOMMENDATION_RATIONALE:\s*(.*?)(?=$)/);

    return {
      summary: summaryMatch?.[1]?.trim() || 'Clinical significance assessment based on pharmacogenomic analysis.',
      mechanism: mechanismMatch?.[1]?.trim() || 'The biological mechanism involves genetic variations affecting drug metabolism.',
      recommendationRationale: rationaleMatch?.[1]?.trim() || 'Therapeutic recommendations are based on established clinical guidelines.'
    };
  }

  private getFallbackExplanation(
    drug: string,
    detectedGenes: string[],
    riskLabel: string
  ): LLMExplanation {
    const geneList = detectedGenes.length > 0 ? detectedGenes.join(' and ') : 'no pharmacogenomic variants';
    
    return {
      summary: `This analysis evaluates the potential interaction between ${drug} and ${geneList}. The risk assessment is ${riskLabel.toLowerCase()}.`,
      mechanism: `Pharmacogenomic variants can affect how individuals metabolize or respond to medications. The detected genetic variations may alter drug metabolism, transport, or target interactions.`,
      recommendationRationale: `Clinical recommendations are based on established pharmacogenomic guidelines and the identified risk level. Regular monitoring and appropriate dose adjustments help optimize therapeutic outcomes while minimizing adverse effects.`
    };
  }

  public isConfigured(): boolean {
    return this.openai !== null;
  }

  // For testing purposes - generates mock explanations
  public generateMockExplanation(
    drug: string,
    detectedGenes: string[],
    riskLabel: string
  ): LLMExplanation {
    const mockExplanations: Record<string, Record<string, LLMExplanation>> = {
      'CLOPIDOGREL': {
        'Ineffective': {
          summary: 'CYP2C19 poor metabolizers have reduced activation of clopidogrel, leading to decreased antiplatelet effect and increased cardiovascular risk.',
          mechanism: 'Clopidogrel is a prodrug that requires CYP2C19-mediated conversion to its active thiol metabolite. Genetic variants in CYP2C19 reduce this activation process, resulting in lower active drug levels.',
          recommendationRationale: 'Alternative antiplatelet agents like ticagrelor or prasugrel are recommended as they do not require CYP2C19 activation. If clopidogrel must be used, higher loading doses may be considered with close monitoring.'
        }
      },
      'CODEINE': {
        'Toxic': {
          summary: 'CYP2D6 ultra-rapid metabolizers convert codeine to morphine rapidly, causing opioid toxicity even at standard doses.',
          mechanism: 'Codeine is metabolized by CYP2D6 to morphine, its active analgesic form. Ultra-rapid metabolizers produce excessive morphine, leading to respiratory depression and other opioid toxicities.',
          recommendationRationale: 'Avoid codeine in ultra-rapid metabolizers. Direct-acting opioids like morphine or oxycodone at appropriate doses are safer alternatives with predictable pharmacokinetics.'
        }
      },
      'WARFARIN': {
        'Adjust Dosage': {
          summary: 'CYP2C9 variants require significantly lower warfarin doses to achieve therapeutic anticoagulation.',
          mechanism: 'CYP2C9 metabolizes S-warfarin, the more potent enantiomer. Reduced CYP2C9 activity leads to slower warfarin clearance and increased anticoagulant effect at standard doses.',
          recommendationRationale: 'Initiate warfarin at 25-50% of standard doses and titrate slowly based on INR monitoring. Consider direct oral anticoagulants as alternatives with more predictable dosing.'
        }
      }
    };

    const drugExplanations = mockExplanations[drug.toUpperCase()];
    if (drugExplanations && drugExplanations[riskLabel]) {
      return drugExplanations[riskLabel];
    }

    // Default fallback
    const fallbackGeneList = detectedGenes.length > 0 ? detectedGenes.join(' and ') : 'standard genetics';
    return {
      summary: `Analysis of ${drug} in the context of ${fallbackGeneList} shows ${riskLabel.toLowerCase()} risk level.`,
      mechanism: 'Genetic variations can influence drug metabolism, efficacy, and safety profiles through various molecular mechanisms.',
      recommendationRationale: 'Clinical management should consider the identified risk factors with appropriate monitoring and therapeutic adjustments.'
    };
  }
}