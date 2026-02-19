# PharmaGuard - AI Precision Medicine Risk Analyzer

A production-ready pharmacogenomic risk prediction system built with Next.js 14, TypeScript, and Tailwind CSS. This application analyzes patient VCF files and provides personalized clinical recommendations based on drug-gene interactions.

## 🎯 Features

- **VCF File Analysis**: Upload and parse pharmacogenomic VCF files
- **Drug Risk Assessment**: Analyze 6 supported medications with evidence-based risk predictions
- **AI-Powered Explanations**: Get detailed clinical explanations using OpenAI-compatible APIs
- **Modern UI**: Responsive design with glassmorphism effects and dark mode support
- **Comprehensive Results**: Detailed pharmacogenomic profiles, risk assessments, and clinical recommendations

## 🧬 Supported Medications

- **CODEINE** - CYP2D6 interactions
- **WARFARIN** - CYP2C9 interactions  
- **CLOPIDOGREL** - CYP2C19 interactions
- **SIMVASTATIN** - SLCO1B1 interactions
- **AZATHIOPRINE** - TPMT interactions
- **FLUOROURACIL** - DPYD interactions

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd pharmaguard

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local
```

### Environment Variables

Create a `.env.local` file with the following variables:

```env
OPENAI_API_KEY=your_openai_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Development

```bash
# Start development server
npm run dev

# Visit http://localhost:3000
```

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/analyze/       # Analysis API endpoint
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main application page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── FileUpload.tsx    # VCF file upload
│   ├── DrugSelector.tsx  # Medication selector
│   └── ResultsDisplay.tsx # Analysis results
├── lib/                  # Utility functions
│   ├── vcf-parser.ts     # VCF file parsing
│   ├── risk-engine.ts    # Risk assessment logic
│   ├── ai-explainer.ts   # AI explanation generation
│   └── utils.ts          # Helper functions
└── types/                # TypeScript interfaces
    └── index.ts          # Type definitions
```

## 🧪 Testing

### Sample Data

The application includes a sample VCF file for testing located at `public/sample.vcf`. This file contains variants for all 6 pharmacogenomic genes.

### Test Scenarios

1. **Upload the sample VCF file**
2. **Select a supported medication** (e.g., "WARFARIN")
3. **Click "Analyze Risk"** to see the results

## 🛠️ Technical Architecture

### Backend Processing

- **VCF Parsing**: Text-based parser focusing on INFO field GENE annotations
- **Risk Engine**: Rule-based system for drug-gene interactions
- **AI Integration**: OpenAI-compatible API for clinical explanations
- **API Validation**: Zod schema validation for input sanitization

### Frontend Components

- **FileUpload**: Drag-and-drop VCF file handling with validation
- **DrugSelector**: Dropdown with supported drugs and custom input
- **ResultsDisplay**: Collapsible sections with detailed analysis
- **RiskBadge**: Color-coded risk level indicators

### Data Flow

1. User uploads VCF file and selects medication
2. File content sent to `/api/analyze` endpoint
3. Server parses VCF and extracts pharmacogenomic variants
4. Risk engine applies drug-gene interaction rules
5. AI explainer generates clinical explanations
6. Results returned in structured JSON format

## 📊 API Response Format

The API returns a comprehensive analysis in the following structure:

```json
{
  "patientId": "PATIENT_XXX",
  "drug": "DRUG_NAME",
  "timestamp": "ISO8601_timestamp",
  "riskAssessment": {
    "riskLabel": "Safe|Adjust Dosage|Toxic|Ineffective|Unknown",
    "confidenceScore": 0.0-1.0,
    "severity": "none|low|moderate|high|critical"
  },
  "pharmacogenomicProfile": {
    "primaryGene": "GENE_SYMBOL",
    "diplotype": "*1/*2",
    "phenotype": "PM|IM|NM|RM|URM|Unknown",
    "detectedVariants": []
  },
  "clinicalRecommendation": {
    "dosageAdjustment": "string",
    "monitoringRequirements": "string",
    "alternativeTherapies": ["string"],
    "specialConsiderations": "string"
  },
  "llmGeneratedExplanation": {
    "summary": "string",
    "mechanism": "string", 
    "recommendationRationale": "string"
  },
  "qualityMetrics": {
    "vcfParsingSuccess": true,
    "totalVariantsParsed": 0,
    "pharmacogenomicVariantsDetected": 0
  }
}
```

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode**: Automatic dark/light theme support
- **Glassmorphism**: Modern frosted glass UI effects
- **Loading States**: Progress indicators during analysis
- **Toast Notifications**: User feedback for actions
- **Smooth Animations**: Enhanced user experience

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Clinical pharmacogenomics guidelines from CPIC and DPWG
- Next.js 14 App Router documentation
- shadcn/ui component library
- Tailwind CSS for styling

## 📞 Support

For issues, questions, or contributions, please open an issue on the GitHub repository.

---
*PharmaGuard - Empowering precision medicine through advanced pharmacogenomic analysis*