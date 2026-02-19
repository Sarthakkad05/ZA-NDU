import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const riskBadgeVariants = cva(
  'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium transition-all duration-200 hover:scale-105',
  {
    variants: {
      variant: {
        safe: 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800',
        adjust: 'bg-yellow-100 text-yellow-800 border border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800',
        toxic: 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800',
        ineffective: 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800',
        unknown: 'bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700',
      },
      size: {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-3 py-1 text-sm',
        lg: 'px-4 py-2 text-base',
      },
    },
    defaultVariants: {
      variant: 'unknown',
      size: 'md',
    },
  }
);

export interface RiskBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof riskBadgeVariants> {
  riskLabel: 'Safe' | 'Adjust Dosage' | 'Toxic' | 'Ineffective' | 'Unknown';
}

export function RiskBadge({ 
  riskLabel, 
  className, 
  variant, 
  size, 
  ...props 
}: RiskBadgeProps) {
  const getVariant = (label: string): VariantProps<typeof riskBadgeVariants>['variant'] => {
    switch (label.toLowerCase()) {
      case 'safe': return 'safe';
      case 'adjust dosage': return 'adjust';
      case 'toxic': return 'toxic';
      case 'ineffective': return 'ineffective';
      default: return 'unknown';
    }
  };

  const displayText = riskLabel === 'Adjust Dosage' ? 'Adjust' : riskLabel;

  return (
    <span
      className={cn(riskBadgeVariants({ variant: variant || getVariant(riskLabel), size }), className)}
      {...props}
    >
      {displayText}
    </span>
  );
}