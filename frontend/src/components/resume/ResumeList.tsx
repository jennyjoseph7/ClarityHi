import { useQuery } from '@tanstack/react-query';
import { FileText, Clock, CheckCircle, XCircle, Loader } from 'lucide-react';
import { resumesApi, ResumeStatus } from '@/api/resumes';

interface Props {
  onSelectResume: (id: number) => void;
}

export const ResumeList = ({ onSelectResume }: Props) => {
  const { data: resumes, isLoading } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumesApi.list(),
    refetchInterval: 5000, // Poll every 5 seconds for status updates
  });

  const getStatusIcon = (status: ResumeStatus) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'processing':
        return <Loader className="text-blue-500 animate-spin" size={20} />;
      case 'failed':
        return <XCircle className="text-red-500" size={20} />;
      default:
        return <Clock className="text-gray-400" size={20} />;
    }
  };

  const getStatusText = (status: ResumeStatus) => {
    switch (status) {
      case 'completed':
        return 'Parsed';
      case 'processing':
        return 'Processing...';
      case 'failed':
        return 'Failed';
      default:
        return 'Uploaded';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${diffDays} days ago`;
  };

  if (isLoading) {
    return <div className="text-center py-8 text-gray-500">Loading resumes...</div>;
  }

  if (!resumes || resumes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No resumes uploaded yet. Upload your first resume to get started!
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {resumes.map((resume) => (
        <div
          key={resume.id}
          onClick={() => resume.status === 'completed' && onSelectResume(resume.id)}
          className={`bg-white border border-gray-200 rounded-lg p-4 transition-shadow ${
            resume.status === 'completed'
              ? 'hover:shadow-md cursor-pointer'
              : 'opacity-75'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3 flex-1">
              <FileText className="text-gray-400 mt-1" size={20} />
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{resume.original_filename}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Uploaded {formatTimeAgo(resume.created_at)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(resume.status)}
              <span className="text-sm font-medium text-gray-700">
                {getStatusText(resume.status)}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
