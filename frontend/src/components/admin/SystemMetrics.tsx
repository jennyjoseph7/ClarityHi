import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/api/admin';
import { Users, Briefcase, FileText, FileStack, Target, TrendingUp } from 'lucide-react';

export const SystemMetrics = () => {
  const { data: metrics, isLoading, isError } = useQuery({
    queryKey: ['admin', 'metrics'],
    queryFn: adminApi.getMetrics,
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 animate-slide-up">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded animate-pulse" style={{animationDelay: `${i * 100}ms`}}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-lg shadow p-6 animate-slide-up">
        <p className="text-red-600">Failed to load system metrics</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow animate-slide-up">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">System Metrics</h2>
        <p className="text-sm text-gray-500 mt-1">
          Overall platform statistics and activity
        </p>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-blue-50 rounded-lg p-5 transform transition-all duration-300 hover:scale-105 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg transition-colors duration-300">
                <Users className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900 transition-colors duration-300">{metrics?.total_users || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-5 transform transition-all duration-300 hover:scale-105 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Briefcase className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{metrics?.total_jobs || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-5 transform transition-all duration-300 hover:scale-105 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <FileText className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Resumes</p>
                <p className="text-2xl font-bold text-gray-900">{metrics?.total_resumes || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-orange-50 rounded-lg p-5 transform transition-all duration-300 hover:scale-105 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-lg">
                <FileStack className="text-orange-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Applications</p>
                <p className="text-2xl font-bold text-gray-900">{metrics?.total_applications || 0}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-gray-50 rounded-lg p-5 transform transition-all duration-300 hover:scale-105 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="bg-gray-100 p-2 rounded-lg">
                <Target className="text-gray-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{metrics?.active_jobs || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-indigo-50 rounded-lg p-5 transform transition-all duration-300 hover:scale-105 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-100 p-2 rounded-lg">
                <TrendingUp className="text-indigo-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Recent Signups (7d)</p>
                <p className="text-2xl font-bold text-gray-900">{metrics?.recent_signups || 0}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};