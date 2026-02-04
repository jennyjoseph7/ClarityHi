interface Props {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const MatchScore = ({ score, size = 'md', showLabel = true }: Props) => {
  // Determine color based on score
  let color = 'text-gray-500';
  let bgColor = 'bg-gray-100';
  let ringColor = 'ring-gray-300';
  
  if (score >= 80) {
    color = 'text-green-700';
    bgColor = 'bg-green-100';
    ringColor = 'ring-green-300';
  } else if (score >= 60) {
    color = 'text-blue-700';
    bgColor = 'bg-blue-100';
    ringColor = 'ring-blue-300';
  } else if (score >= 40) {
    color = 'text-yellow-700';
    bgColor = 'bg-yellow-100';
    ringColor = 'ring-yellow-300';
  } else {
    color = 'text-red-700';
    bgColor = 'bg-red-100';
    ringColor = 'ring-red-300';
  }

  // Size classes
  const sizeClasses = {
    sm: 'h-8 w-8 text-sm',
    md: 'h-12 w-12 text-lg',
    lg: 'h-16 w-16 text-xl',
  };

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className={`${sizeClasses[size]} ${bgColor} rounded-full flex items-center justify-center font-bold ${color} ring-2 ${ringColor} transition-all duration-300 transform hover:scale-110 hover:shadow-md`}
      >
        {score}
      </div>
      {showLabel && (
        <span className={`text-sm font-medium ${color} transition-colors duration-300`}>
          {score >= 80 ? 'Excellent Match' : 
           score >= 60 ? 'Good Match' : 
           score >= 40 ? 'Fair Match' : 'Poor Match'}
        </span>
      )}
    </div>
  );
};
