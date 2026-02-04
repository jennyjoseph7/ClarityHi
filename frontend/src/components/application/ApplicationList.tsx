import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi } from '@/api/applications';
import { ApplicationDetail } from './ApplicationDetail';
import { Clock, Eye, FileText, UserCheck, Briefcase, X } from 'lucide-react';

export const ApplicationList = () => {
  const [selectedApplicationId, setSelectedApplicationId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: applications, isLoading } = useQuery({
    queryKey: ['applications'],
    queryFn: applicationsApi.list,
  });

  const deleteApplication = useMutation({
    mutationFn: applicationsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setSelectedApplicationId(null);
    },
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

  if (!applications || applications.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-1">No applications yet</h3>
        <p className="text-gray-500">
          You haven't applied to any jobs yet. Browse jobs and submit applications to track them here.
        </p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      case 'reviewed':
        return 'bg-yellow-100 text-yellow-800';
      case 'interview':
        return 'bg-purple-100 text-purple-800';
      case 'offer':
        return 'bg-indigo-100 text-indigo-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'withdrawn':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted':
        return <Clock className="w-4 h-4" />;
      case 'reviewed':
        return <Eye className="w-4 h-4" />;
      case 'interview':
        return <UserCheck className="w-4 h-4" />;
      case 'offer':
        return <Briefcase className="w-4 h-4" />;
      case 'accepted':
        return <UserCheck className="w-4 h-4" />;
      case 'rejected':
        return <X className="w-4 h-4" />;
      case 'withdrawn':
        return <X className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">My Applications</h2>
        <p className="text-sm text-gray-500 mt-1">
          {applications.length} application{applications.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="divide-y divide-gray-100">
        {applications.map((application) => (
          <div
            key={application.id}
            className="p-6 hover:bg-gray-50 cursor-pointer transition-colors flex justify-between items-start"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-gray-900">{application.job_title}</h3>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                  {getStatusIcon(application.status)}
                  <span className="ml-1 capitalize">{application.status.replace('_', ' ')}</span>
                </span>
              </div>
              <p className="text-gray-600 mt-1">{application.job_company}</p>
              <p className="text-xs text-gray-400 mt-2">
                Applied with: {application.resume_filename}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Submitted: {new Date(application.submitted_at).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteApplication.mutate(application.id);
              }}
              className="text-gray-400 hover:text-red-500 ml-4"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Application Detail Modal */}
      {selectedApplicationId && (
        <ApplicationDetail
          applicationId={selectedApplicationId}
          onClose={() => setSelectedApplicationId(null)}
        />
      )}
    </div>
  );
};