import { useQuery } from '@tanstack/react-query';
import { jobsApi, JobStatus } from '@/api/jobs';
import { formatDistanceToNow } from 'date-fns';

interface Props {
  onSelectJob: (id: number) => void;
}

export const JobList = ({ onSelectJob }: Props) => {
  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs'],
    queryFn: jobsApi.list,
  });

  const getStatusColor = (status: JobStatus) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'closed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: JobStatus) => {
    switch (status) {
      case 'published':
        return 'Published';
      case 'draft':
        return 'Draft';
      case 'closed':
        return 'Closed';
      default:
        return status;
    }
  };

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

  if (!jobs || jobs.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-500">No jobs posted yet.</p>
        <p className="text-sm text-gray-400 mt-1">Create your first job to get started!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Your Job Postings</h2>
        <p className="text-sm text-gray-500 mt-1">
          {jobs.length} job{jobs.length !== 1 ? 's' : ''}
        </p>
      </div>
      <div className="divide-y divide-gray-100">
        {jobs.map((job) => (
          <div
            key={job.id}
            onClick={() => onSelectJob(job.id)}
            className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{job.title}</h3>
                <p className="text-gray-600 mt-1">{job.company}</p>
                {job.location && (
                  <p className="text-sm text-gray-500 mt-1">{job.location}</p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  Posted {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                    job.status
                  )}`}
                >
                  {getStatusText(job.status)}
                </span>
                {job.quality_score !== undefined && (
                  <div className="text-xs text-gray-500">
                    Quality: {job.quality_score}/100
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
