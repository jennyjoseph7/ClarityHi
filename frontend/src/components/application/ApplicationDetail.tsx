import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi } from '@/api/applications';

interface Props {
  applicationId: number;
  onClose: () => void;
}

export const ApplicationDetail = ({ applicationId, onClose }: Props) => {
  const [isEditing, setIsEditing] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [status, setStatus] = useState('');
  const queryClient = useQueryClient();

  const { data: application, isLoading } = useQuery({
    queryKey: ['application', applicationId],
    queryFn: () => applicationsApi.get(applicationId),
    enabled: !!applicationId,
  });

  const updateApplication = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => applicationsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', applicationId] });
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setIsEditing(false);
    },
  });

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!application) {
    return null;
  }

  const handleSave = () => {
    updateApplication.mutate({
      id: applicationId,
      data: {
        status: status || undefined,
        cover_letter: coverLetter || undefined,
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Application Details</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900">{application.job_title}</h3>
            <p className="text-gray-600">{application.job_company}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-700">Applied With</p>
              <p className="text-sm text-gray-900">{application.resume_filename}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Status</p>
              {isEditing ? (
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                >
                  <option value="submitted">Submitted</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="interview">Interview</option>
                  <option value="offer">Offer</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                  <option value="withdrawn">Withdrawn</option>
                </select>
              ) : (
                <p className="text-sm text-gray-900 capitalize">{application.status.replace('_', ' ')}</p>
              )}
            </div>
          </div>
          
          <div>
            <p className="text-sm font-medium text-gray-700">Submitted At</p>
            <p className="text-sm text-gray-900">{new Date(application.submitted_at).toLocaleString()}</p>
          </div>
          
          <div>
            <p className="text-sm font-medium text-gray-700">Status Updated</p>
            <p className="text-sm text-gray-900">{new Date(application.status_updated_at).toLocaleString()}</p>
          </div>
          
          <div>
            <p className="text-sm font-medium text-gray-700">Cover Letter</p>
            {isEditing ? (
              <textarea
                value={coverLetter || application.cover_letter || ''}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="mt-1 w-full h-32 p-2 border border-gray-300 rounded-md resize-none"
                placeholder="Enter cover letter..."
              />
            ) : (
              <div className="mt-1 p-2 bg-gray-50 rounded-md min-h-32 whitespace-pre-wrap">
                {application.cover_letter || 'No cover letter provided'}
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-6 flex justify-end gap-2">
          {!isEditing ? (
            <button
              onClick={() => {
                setIsEditing(true);
                setCoverLetter(application.cover_letter || '');
                setStatus(application.status);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Edit Application
            </button>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={updateApplication.isPending}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};