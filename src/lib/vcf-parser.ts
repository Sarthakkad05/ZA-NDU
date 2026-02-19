import { VCFFormat, VCFMetadata, DetectedVariant, PHARMACOGENOMIC_GENES } from '@/types';

export class VCFParser {
  private content: string;
  private metadata: VCFMetadata = {
    fileFormat: '',
    infoFields: {}
  };
  private variants: VCFFormat[] = [];

  constructor(content: string) {
    this.content = content;
  }

  public parse(): { metadata: VCFMetadata; variants: VCFFormat[] } {
    const lines = this.content.split('\n');
    
    for (const line of lines) {
      if (line.startsWith('##')) {
        this.parseMetadata(line);
      } else if (line.startsWith('#CHROM')) {
        // Header line - we can parse sample names if needed
        continue;
      } else if (line.trim() && !line.startsWith('#')) {
        const variant = this.parseVariantLine(line);
        if (variant) {
          this.variants.push(variant);
        }
      }
    }

    return {
      metadata: this.metadata,
      variants: this.variants
    };
  }

  private parseMetadata(line: string): void {
    if (line.startsWith('##fileformat=')) {
      this.metadata.fileFormat = line.substring(13);
    } else if (line.startsWith('##INFO=<')) {
      // Parse INFO field definitions
      const match = line.match(/ID=([^,]+).*Description="([^"]+)"/);
      if (match && this.metadata.infoFields) {
        this.metadata.infoFields[match[1]] = match[2];
      }
    }
  }

  private parseVariantLine(line: string): VCFFormat | null {
    const fields = line.split('\t');
    if (fields.length < 8) return null;

    return {
      chrom: fields[0],
      pos: parseInt(fields[1]),
      id: fields[2],
      ref: fields[3],
      alt: fields[4],
      qual: parseFloat(fields[5]),
      filter: fields[6],
      info: fields[7],
      format: fields[8],
      samples: fields.length > 9 ? this.parseSamples(fields.slice(9), fields[8]) : {}
    };
  }

  private parseSamples(sampleFields: string[], format: string): Record<string, string> {
    const formats = format.split(':');
    const samples: Record<string, string> = {};
    
    sampleFields.forEach((sampleData, index) => {
      const sampleName = `Sample_${index + 1}`;
      const values = sampleData.split(':');
      const sampleObj: Record<string, string> = {};
      
      formats.forEach((fmt, i) => {
        if (values[i]) {
          sampleObj[fmt] = values[i];
        }
      });
      
      samples[sampleName] = JSON.stringify(sampleObj);
    });
    
    return samples;
  }

  public extractPharmacogenomicGenes(): DetectedVariant[] {
    const detectedVariants: DetectedVariant[] = [];
    
    for (const variant of this.variants) {
      // Look for GENE= in INFO field
      const geneMatch = variant.info.match(/GENE=([A-Z0-9]+)/);
      if (geneMatch) {
        const geneSymbol = geneMatch[1];
        
        // Check if it's one of our pharmacogenomic genes
        const isPharmacogenomic = PHARMACOGENOMIC_GENES.some(
          gene => gene.symbol === geneSymbol
        );
        
        if (isPharmacogenomic) {
          detectedVariants.push({
            chromosome: variant.chrom,
            position: variant.pos,
            reference: variant.ref,
            alternate: variant.alt,
            gene: geneSymbol,
            rsid: variant.id !== '.' ? variant.id : undefined
          });
        }
      }
    }
    
    return detectedVariants;
  }

  public getQualityMetrics(): {
    totalVariants: number;
    pharmacogenomicVariants: number;
    parsingSuccess: boolean;
  } {
    const pharmacogenomicVariants = this.extractPharmacogenomicGenes();
    
    return {
      totalVariants: this.variants.length,
      pharmacogenomicVariants: pharmacogenomicVariants.length,
      parsingSuccess: this.variants.length > 0
    };
  }
}

export function generatePatientId(): string {
  return `PATIENT_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
}

export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function validateVCFFile(file: File): { valid: boolean; error?: string } {
  // Check file type
  if (!file.name.toLowerCase().endsWith('.vcf')) {
    return { valid: false, error: 'File must be a .vcf file' };
  }

  // Check file size (5MB limit)
  if (file.size > 5 * 1024 * 1024) {
    return { valid: false, error: 'File size must be less than 5MB' };
  }

  return { valid: true };
}

export function downloadJSON(data: any, filename: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text);
  } else {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    return Promise.resolve();
  }
}