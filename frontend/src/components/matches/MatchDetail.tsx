import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { matchesApi } from '@/api/matches';
import { MatchScore } from './MatchScore';
import { ChevronDown, ChevronRight, Plus, Minus } from 'lucide-react';

interface Props {
  matchId: number;
  onClose: () => void;
}

export const MatchDetail = ({ matchId, onClose }: Props) => {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    skills: true,
    experience: true,
    education: true,
  });

  const { data: match, isLoading } = useQuery({
    queryKey: ['match', matchId],
    queryFn: () => matchesApi.get(matchId),
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <p>Loading match details...</p>
        </div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <p>Match not found</p>
          <button
            onClick={onClose}
            className="mt-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const breakdown = match.breakdown;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Match Analysis</h2>
            <p className="text-sm text-gray-500">Score: {match.score}/100</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <ChevronDown size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Overall Score */}
          <div className="text-center py-4">
            <MatchScore score={match.score} size="lg" showLabel={true} />
          </div>

          {/* Skills Section */}
          {breakdown?.skills && (
            <div className="border border-gray-200 rounded-lg">
              <button
                onClick={() => toggleSection('skills')}
                className="w-full px-4 py-3 flex justify-between items-center text-left bg-gray-50 hover:bg-gray-100 rounded-t-lg"
              >
                <h3 className="font-medium text-gray-900">Skills Analysis</h3>
                {expandedSections.skills ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              </button>
              
              {expandedSections.skills && (
                <div className="p-4 space-y-4">
                  {/* Required Skills Matched */}
                  {breakdown.skills.required_matched.length > 0 && (
                    <div>
                      <h4 className="font-medium text-green-700 flex items-center gap-1">
                        <Plus size={16} /> Required Skills Matched
                      </h4>
                      <ul className="mt-2 space-y-1">
                        {breakdown.skills.required_matched.map((skill, idx) => (
                          <li key={idx} className="text-sm text-gray-700 flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            {skill}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Required Skills Missing */}
                  {breakdown.skills.required_missing.length > 0 && (
                    <div>
                      <h4 className="font-medium text-red-700 flex items-center gap-1">
                        <Minus size={16} /> Required Skills Missing
                      </h4>
                      <ul className="mt-2 space-y-1">
                        {breakdown.skills.required_missing.map((skill, idx) => (
                          <li key={idx} className="text-sm text-gray-700 flex items-center gap-2">
                            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                            {skill}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Preferred Skills */}
                  {breakdown.skills.preferred_matched.length > 0 && (
                    <div>
                      <h4 className="font-medium text-blue-700">Preferred Skills Matched</h4>
                      <ul className="mt-2 space-y-1">
                        {breakdown.skills.preferred_matched.map((skill, idx) => (
                          <li key={idx} className="text-sm text-gray-700 flex items-center gap-2">
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            {skill}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Score Details */}
                  <div className="pt-2 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-2">Score Breakdown</h4>
                    <div className="space-y-1">
                      {breakdown.skills.score_details.map((detail, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-gray-600">{detail.skill}</span>
                          <span className={`font-medium ${detail.points >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {detail.points >= 0 ? '+' : ''}{detail.points} points
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Experience Section */}
          {breakdown?.experience && (
            <div className="border border-gray-200 rounded-lg">
              <button
                onClick={() => toggleSection('experience')}
                className="w-full px-4 py-3 flex justify-between items-center text-left bg-gray-50 hover:bg-gray-100 rounded-t-lg"
              >
                <h3 className="font-medium text-gray-900">Experience Match</h3>
                {expandedSections.experience ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              </button>
              
              {expandedSections.experience && (
                <div className="p-4">
                  <div className={`flex items-center gap-2 ${breakdown.experience.level_match ? 'text-green-700' : 'text-red-700'}`}>
                    <span className={`w-3 h-3 rounded-full ${breakdown.experience.level_match ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    <span className="font-medium">
                      {breakdown.experience.level_match ? 'Level Match' : 'Level Mismatch'}
                    </span>
                    <span className="ml-auto font-bold">+{breakdown.experience.points} points</span>
                  </div>
                  {breakdown.experience.reason && (
                    <p className="text-sm text-gray-600 mt-1">{breakdown.experience.reason}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Education Section */}
          {breakdown?.education && (
            <div className="border border-gray-200 rounded-lg">
              <button
                onClick={() => toggleSection('education')}
                className="w-full px-4 py-3 flex justify-between items-center text-left bg-gray-50 hover:bg-gray-100 rounded-t-lg"
              >
                <h3 className="font-medium text-gray-900">Education Match</h3>
                {expandedSections.education ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              </button>
              
              {expandedSections.education && (
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Degree Match</span>
                    <span className={`font-medium ${breakdown.education.degree_match ? 'text-green-600' : 'text-red-600'}`}>
                      {breakdown.education.degree_match ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Field Relevance</span>
                    <span className={`font-medium ${breakdown.education.field_match ? 'text-green-600' : 'text-red-600'}`}>
                      {breakdown.education.field_match ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-gray-200 flex justify-between">
                    <span className="font-medium text-gray-900">Total Education Points</span>
                    <span className="font-bold text-gray-900">+{breakdown.education.points} points</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
