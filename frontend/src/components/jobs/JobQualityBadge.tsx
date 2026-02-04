import { AlertCircle, CheckCircle, Circle } from 'lucide-react';

interface Props {
  score: number;
}

export const JobQualityBadge = ({ score }: Props) => {
  let color = 'text-gray-500';
  let bgColor = 'bg-gray-100';
  let Icon = Circle;

  if (score >= 80) {
    color = 'text-green-700';
    bgColor = 'bg-green-100';
    Icon = CheckCircle;
  } else if (score >= 60) {
    color = 'text-yellow-700';
    bgColor = 'bg-yellow-100';
    Icon = Circle;
  } else {
    color = 'text-red-700';
    bgColor = 'bg-red-100';
    Icon = AlertCircle;
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${bgColor}`}>
      <Icon size={14} className={color} />
      <span className={`text-xs font-medium ${color}`}>
        {score}/100
      </span>
    </div>
  );
};
