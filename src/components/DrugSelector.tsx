'use client';

import { useState } from 'react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SUPPORTED_DRUGS } from '@/types';

interface DrugSelectorProps {
  onDrugChange: (drug: string) => void;
  className?: string;
}

export function DrugSelector({ onDrugChange, className }: DrugSelectorProps) {
  const [selectedDrug, setSelectedDrug] = useState('');
  const [customDrug, setCustomDrug] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const handleDrugSelect = (value: string) => {
    if (value === 'custom') {
      setUseCustom(true);
      setSelectedDrug('');
      onDrugChange(customDrug);
    } else {
      setUseCustom(false);
      setSelectedDrug(value);
      setCustomDrug('');
      onDrugChange(value);
    }
  };

  const handleCustomDrugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomDrug(value);
    if (useCustom) {
      onDrugChange(value);
    }
  };

  return (
    <div className={className}>
      <Label htmlFor="drug-select" className="text-lg font-medium text-gray-900 dark:text-white mb-3 block">
        Select Medication
      </Label>
      
      <div className="space-y-4">
        <div className="bg-white/50 backdrop-blur-sm dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <Select onValueChange={handleDrugSelect} value={useCustom ? 'custom' : selectedDrug}>
            <SelectTrigger className="w-full h-12 text-lg">
              <SelectValue placeholder="Choose a medication or enter custom" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="custom" className="text-base py-3">
                <span className="font-medium">Custom Medication</span>
                <span className="text-gray-500 text-sm block">Enter medication name below</span>
              </SelectItem>
              <SelectItem value="divider" disabled className="text-gray-300 cursor-default">
                ────────── Supported Medications ──────────
              </SelectItem>
              {SUPPORTED_DRUGS.map((drug) => (
                <SelectItem key={drug} value={drug} className="text-base py-3 font-medium">
                  {drug}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {useCustom && (
          <div className="bg-white/50 backdrop-blur-sm dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <Label htmlFor="custom-drug" className="text-base font-medium text-gray-900 dark:text-white mb-2 block">
              Custom Medication Name
            </Label>
            <Input
              id="custom-drug"
              type="text"
              placeholder="Enter medication name (e.g., LISINOPRIL, METFORMIN)"
              value={customDrug}
              onChange={handleCustomDrugChange}
              className="h-12 text-base"
            />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Note: Custom medications will be analyzed but may not have specific pharmacogenomic guidelines
            </p>
          </div>
        )}

        {!useCustom && selectedDrug && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-3"></div>
              <div>
                <p className="font-medium text-green-800 dark:text-green-200">
                  Selected: {selectedDrug}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  This medication has established pharmacogenomic guidelines
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}