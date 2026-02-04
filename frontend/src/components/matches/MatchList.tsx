import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { matchesApi } from '@/api/matches';
import { MatchScore } from './MatchScore';
import { MatchDetail } from './MatchDetail';
import { RefreshCw } from 'lucide-react';

interface Props {
  resumeId: number;
}

export const MatchList = ({ resumeId }: Props) => {
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: matches, isLoading } = useQuery({
    queryKey: ['matches', 'resume', resumeId],
    queryFn: () => matchesApi.getForResume(resumeId),
  });

  const calculateAllMatches = useMutation({
    mutationFn: async () => {
      await matchesApi.calculateBatch(resumeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches', 'resume', resumeId] });
    },
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 animate-slide-up">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i, index) => (
              <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" style={{ animationDelay: `${index * 100}ms` }}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center animate-slide-up">
        <p className="text-gray-500">No matches calculated yet.</p>
        <p className="text-sm text-gray-400 mt-1">
          Upload a resume and browse jobs to see match scores!
        </p>
        <button
          onClick={() => calculateAllMatches.mutate()}
          disabled={calculateAllMatches.isPending}
          className="mt-4 px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2 mx-auto transition-all duration-300 hover:scale-[1.02]"
        >
          <RefreshCw size={16} className={calculateAllMatches.isPending ? 'animate-spin' : ''} />
          {calculateAllMatches.isPending ? 'Calculating...' : 'Calculate Matches'}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow animate-slide-up">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Job Matches</h2>
            <p className="text-sm text-gray-500 mt-1">
              {matches.length} match{matches.length !== 1 ? 'es' : ''}
            </p>
          </div>
          <button
            onClick={() => calculateAllMatches.mutate()}
            disabled={calculateAllMatches.isPending}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-primary-600 hover:text-primary-700 disabled:opacity-50 transition-colors duration-300"
          >
            <RefreshCw size={16} className={calculateAllMatches.isPending ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>
      
      <div className="divide-y divide-gray-100">
        {matches.map((match, index) => (
          <div
            key={match.id}
            onClick={() => setSelectedMatchId(match.id)}
            className="p-6 hover:bg-gray-50 cursor-pointer transition-all duration-300 transform hover:scale-[1.01] hover:shadow-sm"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{match.job_title}</h3>
                <p className="text-gray-600 mt-1">{match.job_company}</p>
                <p className="text-xs text-gray-400 mt-2">
                  Matched {new Date(match.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <MatchScore score={match.score} size="md" showLabel={false} />
                <span className="text-xs text-gray-500">
                  {match.score}/100
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Match Detail Modal */}
      {selectedMatchId && (
        <MatchDetail
          matchId={selectedMatchId}
          onClose={() => setSelectedMatchId(null)}
        />
      )}
    </div>
  );
};
