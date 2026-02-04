import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '@/api/jobs';
import { JobForm } from './JobForm';
import { JobQualityBadge } from './JobQualityBadge';
import { Edit, Trash2, Eye, Play, BarChart3 } from 'lucide-react';

interface Props {
  jobId: number;
  onClose: () => void;
}

export const JobDetail = ({ jobId, onClose }: Props) => {
  const [isEditing, setIsEditing] = useState(false);
  const queryClient = useQueryClient();

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => jobsApi.get(jobId),
  });

  const deleteMutation = useMutation({
    mutationFn: () => jobsApi.delete(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      onClose();
    },
  });

  const publishMutation = useMutation({
    mutationFn: () => jobsApi.publish(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', jobId] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: () => jobsApi.analyze(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', jobId] });
    },
  });

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <p>Loading job details...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <p>Job not found</p>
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

  const canPublish = job.status === 'draft' && job.quality_score !== undefined;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{job.title}</h2>
            <p className="text-gray-600">{job.company}</p>
          </div>
          <div className="flex items-center gap-2">
            {job.status === 'draft' && (
              <button
                onClick={() => publishMutation.mutate()}
                disabled={publishMutation.isPending || !canPublish}
                className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                <Play size={16} />
                Publish
              </button>
            )}
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 text-gray-500 hover:text-gray-700 rounded hover:bg-gray-100"
            >
              <Edit size={18} />
            </button>
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="p-2 text-red-500 hover:text-red-700 rounded hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 size={18} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 rounded hover:bg-gray-100"
            >
              <Eye size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {isEditing ? (
            <JobForm
              jobId={jobId}
              initialData={job}
              onSuccess={() => setIsEditing(false)}
            />
          ) : (
            <div className="space-y-6">
              {/* Quality Score */}
              {job.quality_score !== undefined && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">Job Quality</h3>
                    <JobQualityBadge score={job.quality_score} />
                  </div>
                  <button
                    onClick={() => analyzeMutation.mutate()}
                    disabled={analyzeMutation.isPending}
                    className="mt-2 text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                  >
                    <BarChart3 size={16} />
                    {analyzeMutation.isPending ? 'Analyzing...' : 'Re-analyze'}
                  </button>
                </div>
              )}

              {/* Job Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {job.location && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Location</h4>
                    <p className="mt-1 text-gray-900">{job.location}</p>
                  </div>
                )}
                {job.work_type && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Work Type</h4>
                    <p className="mt-1 text-gray-900 capitalize">{job.work_type}</p>
                  </div>
                )}
                {job.experience_level && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Experience Level</h4>
                    <p className="mt-1 text-gray-900 capitalize">{job.experience_level}</p>
                  </div>
                )}
                {(job.salary_min || job.salary_max) && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Salary Range</h4>
                    <p className="mt-1 text-gray-900">
                      {job.salary_min ? `$${job.salary_min.toLocaleString()}` : 'N/A'} -{' '}
                      {job.salary_max ? `$${job.salary_max.toLocaleString()}` : 'N/A'}
                    </p>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <h4 className="text-sm font-medium text-gray-500">Description</h4>
                <div className="mt-2 prose max-w-none">
                  <p className="text-gray-900 whitespace-pre-wrap">{job.description}</p>
                </div>
              </div>

              {/* Extracted Requirements */}
              {job.extracted_requirements && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-3">Requirements</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {job.extracted_requirements.required_skills.length > 0 && (
                      <div>
                        <h5 className="font-medium text-gray-900 mb-2">Required Skills</h5>
                        <ul className="space-y-1">
                          {job.extracted_requirements.required_skills.map((skill, idx) => (
                            <li key={idx} className="text-sm text-gray-700">
                              {skill.name}
                              {skill.years_preferred && (
                                <span className="text-gray-500"> ({skill.years_preferred}+ years)</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {job.extracted_requirements.preferred_skills.length > 0 && (
                      <div>
                        <h5 className="font-medium text-gray-900 mb-2">Preferred Skills</h5>
                        <ul className="space-y-1">
                          {job.extracted_requirements.preferred_skills.map((skill, idx) => (
                            <li key={idx} className="text-sm text-gray-700">
                              {skill.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Quality Issues */}
              {job.quality_issues && job.quality_issues.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-3">Quality Issues</h4>
                  <div className="space-y-2">
                    {job.quality_issues.map((issue, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-md text-sm ${
                          issue.severity === 'high'
                            ? 'bg-red-50 text-red-800 border border-red-200'
                            : issue.severity === 'medium'
                            ? 'bg-yellow-50 text-yellow-800 border border-yellow-200'
                            : 'bg-gray-50 text-gray-800 border border-gray-200'
                        }`}
                      >
                        <strong>{issue.type}:</strong> {issue.message}
                      </div>
                    ))}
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
