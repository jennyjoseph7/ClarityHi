import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { matchesApi } from '@/api/matches';
import { MatchDetail } from '@/components/matches';
import { User, Star, Award, FileText, ThumbsUp, ThumbsDown, MessageSquare, Flag } from 'lucide-react';

interface Props {
  jobId: number;
}

export const ApplicantReviewList = ({ jobId }: Props) => {
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);

  const { data: applicants, isLoading } = useQuery({
    queryKey: ['applicants', 'job', jobId],
    queryFn: () => matchesApi.getForJob(jobId),
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!applicants || applicants.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <User className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-1">No applicants yet</h3>
        <p className="text-gray-500">
          No candidates have applied to this job yet. Once applications come in, you'll be able to review them here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Applicants</h2>
            <p className="text-sm text-gray-500 mt-1">
              {applicants.length} candidate{applicants.length !== 1 ? 's' : ''} - Ranked by match score
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {applicants
          .sort((a, b) => b.score - a.score) // Sort by score descending
          .map((match) => (
            <div
              key={match.id}
              onClick={() => setSelectedMatchId(match.id)}
              className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-gray-900">Candidate #{match.resume_id}</h3>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-xs font-medium text-gray-700">{match.score}/100</span>
                    </div>
                  </div>
                  <p className="text-gray-600 mt-1 text-sm">Matched on {new Date(match.created_at).toLocaleDateString()}</p>
                  
                  {/* Show resume info if available */}
                  <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      <span>Resume ID: {match.resume_id}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Award className="w-3 h-3" />
                      <span>Match Score: {match.score}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1">
                    <div className={`w-3 h-3 rounded-full ${
                      match.score >= 80 ? 'bg-green-500' :
                      match.score >= 60 ? 'bg-yellow-500' :
                      match.score >= 40 ? 'bg-orange-500' : 'bg-red-500'
                    }`}></div>
                    <span className="text-xs font-medium text-gray-700">{match.score}/100</span>
                  </div>
                  
                  {/* Action buttons for ranking */}
                  <div className="flex gap-1 mt-1">
                    <button className="p-1 text-green-600 hover:bg-green-100 rounded" title="Approve">
                      <ThumbsUp size={14} />
                    </button>
                    <button className="p-1 text-red-600 hover:bg-red-100 rounded" title="Reject">
                      <ThumbsDown size={14} />
                    </button>
                    <button className="p-1 text-blue-600 hover:bg-blue-100 rounded" title="Notes">
                      <MessageSquare size={14} />
                    </button>
                    <button className="p-1 text-yellow-600 hover:bg-yellow-100 rounded" title="Flag">
                      <Flag size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Match Detail Modal for Applicant */}
      {selectedMatchId && (
        <MatchDetail
          matchId={selectedMatchId}
          onClose={() => setSelectedMatchId(null)}
        />
      )}
    </div>
  );
};