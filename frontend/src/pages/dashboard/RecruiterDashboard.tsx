import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, Users, FileSearch, Plus, Briefcase } from 'lucide-react';
import { JobForm, JobList, JobDetail } from '@/components/jobs';
import { ApplicantReviewList } from '@/components/applicant';

export const RecruiterDashboard = () => {
  const { user, logout } = useAuth();
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'jobs' | 'applicants'>('jobs');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-900">Recruiter Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              Welcome, {user?.full_name || user?.email}
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <LogOut size={18} />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showCreateForm ? (
          <div className="max-w-3xl mx-auto">
            <JobForm onSuccess={() => setShowCreateForm(false)} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Jobs List or Applicants List */}
            <div className="lg:col-span-2">
              {/* Tab Navigation */}
              <div className="bg-white rounded-lg shadow">
                <div className="border-b border-gray-200">
                  <nav className="flex -mb-px">
                    <button
                      onClick={() => setActiveTab('jobs')}
                      className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                        activeTab === 'jobs'
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      My Jobs
                    </button>
                    <button
                      onClick={() => setActiveTab('applicants')}
                      className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                        activeTab === 'applicants'
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      Applicants
                    </button>
                  </nav>
                </div>
                
                <div className="p-6">
                  {activeTab === 'jobs' ? (
                    <JobList onSelectJob={setSelectedJobId} />
                  ) : (
                    <>
                      <div className="mb-6">
                        <h2 className="text-lg font-medium text-gray-900 mb-2">Applicants</h2>
                        <p className="text-gray-600 text-sm">
                          Review and rank candidates who have applied to your jobs.
                        </p>
                      </div>
                      
                      {selectedJobId ? (
                        <ApplicantReviewList jobId={selectedJobId} />
                      ) : (
                        <div className="bg-gray-50 rounded-lg p-8 text-center">
                          <Briefcase className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Job</h3>
                          <p className="text-gray-500">
                            Choose a job from your list to see applicants.
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Quick Actions */}
            <div className="space-y-6">
              {/* Post Job Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary-100 p-3 rounded-full">
                    <Plus className="text-primary-600" size={24} />
                  </div>
                  <h2 className="text-lg font-medium text-gray-900">Post a Job</h2>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  Create a new job posting and find the perfect candidates.
                </p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 text-sm font-medium transition-colors"
                >
                  Create Job
                </button>
              </div>

              {/* View Candidates Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-green-100 p-3 rounded-full">
                    <Users className="text-green-600" size={24} />
                  </div>
                  <h2 className="text-lg font-medium text-gray-900">Candidates</h2>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  Review and manage candidate applications.
                </p>
                <button 
                  onClick={() => setActiveTab('applicants')}
                  className="text-primary-600 text-sm font-medium hover:text-primary-700"
                >
                  View Candidates
                </button>
              </div>

              {/* Search Talent Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-purple-100 p-3 rounded-full">
                    <FileSearch className="text-purple-600" size={24} />
                  </div>
                  <h2 className="text-lg font-medium text-gray-900">Search Talent</h2>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  Search for candidates by skills and experience.
                </p>
                <button className="text-primary-600 text-sm font-medium hover:text-primary-700">
                  Search Now
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Job Detail Modal */}
      {selectedJobId && (
        <JobDetail jobId={selectedJobId} onClose={() => setSelectedJobId(null)} />
      )}
    </div>
  );
};
