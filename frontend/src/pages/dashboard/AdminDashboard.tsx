import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, Users, Briefcase, BarChart3, Activity } from 'lucide-react';
import { SystemMetrics } from '@/components/admin';
import { AuditLogs } from '@/components/admin';

export const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'audit'>('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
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
        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('metrics')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'metrics'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                System Metrics
              </button>
              <button
                onClick={() => setActiveTab('audit')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'audit'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Audit Logs
              </button>
            </nav>
          </div>
        </div>

        {activeTab === 'overview' && (
          <div>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600 mb-1">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600 mb-1">Active Jobs</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600 mb-1">Applications</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600 mb-1">Matches</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Manage Users Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary-100 p-3 rounded-full">
                    <Users className="text-primary-600" size={24} />
                  </div>
                  <h2 className="text-lg font-medium text-gray-900">Manage Users</h2>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  View and manage all platform users.
                </p>
                <button className="text-primary-600 text-sm font-medium hover:text-primary-700">
                  View Users
                </button>
              </div>

              {/* Manage Jobs Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-green-100 p-3 rounded-full">
                    <Briefcase className="text-green-600" size={24} />
                  </div>
                  <h2 className="text-lg font-medium text-gray-900">Manage Jobs</h2>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  Review and moderate job postings.
                </p>
                <button className="text-primary-600 text-sm font-medium hover:text-primary-700">
                  View Jobs
                </button>
              </div>

              {/* Analytics Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-purple-100 p-3 rounded-full">
                    <BarChart3 className="text-purple-600" size={24} />
                  </div>
                  <h2 className="text-lg font-medium text-gray-900">Analytics</h2>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  View platform metrics and insights.
                </p>
                <button 
                  onClick={() => setActiveTab('metrics')}
                  className="text-primary-600 text-sm font-medium hover:text-primary-700"
                >
                  View Analytics
                </button>
              </div>

              {/* Audit Logs Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-orange-100 p-3 rounded-full">
                    <Activity className="text-orange-600" size={24} />
                  </div>
                  <h2 className="text-lg font-medium text-gray-900">Audit Logs</h2>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  Monitor system activity and user actions.
                </p>
                <button 
                  onClick={() => setActiveTab('audit')}
                  className="text-primary-600 text-sm font-medium hover:text-primary-700"
                >
                  View Logs
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'metrics' && (
          <div>
            <SystemMetrics />
          </div>
        )}

        {activeTab === 'audit' && (
          <div>
            <AuditLogs />
          </div>
        )}
      </main>
    </div>
  );
};
