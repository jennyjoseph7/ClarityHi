import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, User, Target, FileText } from 'lucide-react';
import { ResumeUpload, ResumeList, ResumeDetail } from '@/components/resume';
import { MatchList } from '@/components/matches';
import { ApplicationList } from '@/components/application';

export const CandidateDashboard = () => {
  const { user, logout } = useAuth();
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'resumes' | 'matches' | 'applications'>('resumes');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-900">Candidate Dashboard</h1>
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Resume Upload & List or Matches */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tab Navigation */}
            <div className="bg-white rounded-lg shadow">
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px">
                  <button
                    onClick={() => setActiveTab('resumes')}
                    className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                      activeTab === 'resumes'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    My Resumes
                  </button>
                  <button
                    onClick={() => setActiveTab('matches')}
                    className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                      activeTab === 'matches'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Job Matches
                  </button>
                  <button
                    onClick={() => setActiveTab('applications')}
                    className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                      activeTab === 'applications'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    My Applications
                  </button>
                </nav>
              </div>
              
              <div className="p-6">
                {activeTab === 'resumes' ? (
                  <>
                    {/* Resume Upload */}
                    <ResumeUpload />
                    
                    {/* Resume List */}
                    <div className="mt-6">
                      <h2 className="text-lg font-medium text-gray-900 mb-4">My Resumes</h2>
                      <ResumeList onSelectResume={setSelectedResumeId} />
                    </div>
                  </>
                ) : activeTab === 'matches' ? (
                  <>
                    {/* Matches Header */}
                    <div className="mb-6">
                      <h2 className="text-lg font-medium text-gray-900 mb-2">Job Matches</h2>
                      <p className="text-gray-600 text-sm">
                        See how well your resumes match available job opportunities.
                      </p>
                    </div>
                    
                    {/* Match List */}
                    {selectedResumeId ? (
                      <MatchList resumeId={selectedResumeId} />
                    ) : (
                      <div className="bg-gray-50 rounded-lg p-8 text-center">
                        <Target className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Resume</h3>
                        <p className="text-gray-500">
                          Choose a resume from your list to see job matches.
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {/* Applications Header */}
                    <div className="mb-6">
                      <h2 className="text-lg font-medium text-gray-900 mb-2">My Applications</h2>
                      <p className="text-gray-600 text-sm">
                        Track the status of your job applications.
                      </p>
                    </div>
                    
                    {/* Application List */}
                    <ApplicationList />
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Quick Actions */}
          <div className="space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-primary-100 p-3 rounded-full">
                  <User className="text-primary-600" size={24} />
                </div>
                <h2 className="text-lg font-medium text-gray-900">My Profile</h2>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                Complete your profile to improve job matches.
              </p>
              <button className="text-primary-600 text-sm font-medium hover:text-primary-700">
                Edit Profile
              </button>
            </div>

            {/* Applications Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-100 p-3 rounded-full">
                  <FileText className="text-blue-600" size={24} />
                </div>
                <h2 className="text-lg font-medium text-gray-900">My Applications</h2>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                Track the status of your job applications.
              </p>
              <button 
                onClick={() => setActiveTab('applications')}
                className="text-primary-600 text-sm font-medium hover:text-primary-700"
              >
                View Applications
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Resume Detail Modal */}
      {selectedResumeId && activeTab === 'resumes' && (
        <ResumeDetail
          resumeId={selectedResumeId}
          onClose={() => setSelectedResumeId(null)}
        />
      )}
    </div>
  );
};