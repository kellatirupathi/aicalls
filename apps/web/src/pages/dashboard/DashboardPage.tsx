// ===========================================
// Dashboard Page
// ===========================================

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowDown, Phone, Users, Clock, BarChart3, PieChart, Activity } from 'lucide-react';
import { api } from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { MetricCard } from '../../components/MetricCard';
import { DataTable } from '../../components/DataTable';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';

interface DashboardOverview {
  totalCalls: number;
  completionRate: number;
  avgDuration: number;
  callsThisWeek: number;
  activeCampaigns: number;
  pendingBatches: number;
}

interface RecentCall {
  id: string;
  studentName: string;
  phone: string;
  campaignName: string | null;
  batchName: string | null;
  agentName: string;
  durationSeconds: number | null;
  status: string;
  startedAt: string | null;
}

interface StatusBreakdown {
  status: string;
  count: number;
  percentage: number;
}

function DashboardPage() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [recentCalls, setRecentCalls] = useState<RecentCall[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<StatusBreakdown[]>([]);
  const [callVolume, setCallVolume] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch all dashboard data in parallel
      const [overviewRes, recentCallsRes, statusBreakdownRes, callVolumeRes] = await Promise.all([
        api.get('/api/dashboard/overview'),
        api.get('/api/dashboard/recent-calls'),
        api.get('/api/dashboard/status-breakdown'),
        api.get('/api/dashboard/call-volume'),
      ]);

      setOverview(overviewRes.data.data);
      setRecentCalls(overviewRes.data.data.recentCalls || []);
      setStatusBreakdown(statusBreakdownRes.data.data || []);
      setCallVolume(callVolumeRes.data.data || []);
    } catch (error: any) {
      setError(error.message || 'Failed to fetch dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (seconds === null) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-success';
      case 'answered':
      case 'streaming':
        return 'text-primary';
      case 'failed':
      case 'no_answer':
      case 'busy':
        return 'text-danger';
      case 'initiated':
      case 'ringing':
        return 'text-warning';
      default:
        return 'text-muted';
    }
  };

  const recentCallsColumns = [
    { header: 'Student', accessor: 'studentName' },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Campaign/Batch', accessor: (row: RecentCall) => row.campaignName || row.batchName || 'N/A' },
    { header: 'Agent', accessor: 'agentName' },
    { header: 'Duration', accessor: (row: RecentCall) => formatDuration(row.durationSeconds) },
    { header: 'Status', accessor: (row: RecentCall) => (
      <span className={`badge ${getStatusColor(row.status)}`}>
        {row.status.replace('_', ' ')}
      </span>
    ) },
    { header: 'Started At', accessor: (row: RecentCall) => formatDate(row.startedAt) },
    { header: 'Actions', accessor: (row: RecentCall) => (
      <Link to={`/calls/${row.id}`} className="text-primary hover:underline">
        View
      </Link>
    ) },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-page-title">Dashboard</h1>
        </div>
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-page-title">Dashboard</h1>
        </div>
        <EmptyState
          title="Error Loading Dashboard"
          description={error}
          action={<Button onClick={fetchDashboardData}>Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-page-title">Dashboard</h1>
          <p className="text-muted-text mt-1">Overview of your voice screening activity</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" size="sm">
            <Activity className="w-4 h-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Calls"
          value={overview?.totalCalls || 0}
          icon={<Phone className="w-6 h-6" />}
          trend={overview?.callsThisWeek || 0}
          trendIcon={<ArrowUp className="w-4 h-4" />}
          trendColor="text-success"
        />
        <MetricCard
          title="Completion Rate"
          value={`${overview?.completionRate || 0}%`}
          icon={<BarChart3 className="w-6 h-6" />}
          trend={0}
          trendIcon={<ArrowUp className="w-4 h-4" />}
          trendColor="text-success"
        />
        <MetricCard
          title="Avg Duration"
          value={formatDuration(overview?.avgDuration || 0)}
          icon={<Clock className="w-6 h-6" />}
          trend={0}
          trendIcon={<ArrowUp className="w-4 h-4" />}
          trendColor="text-success"
        />
        <MetricCard
          title="Calls This Week"
          value={overview?.callsThisWeek || 0}
          icon={<Users className="w-6 h-6" />}
          trend={0}
          trendIcon={<ArrowUp className="w-4 h-4" />}
          trendColor="text-success"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Call Volume</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
              <p className="text-muted-text">Call volume chart will be displayed here</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
              <p className="text-muted-text">Status breakdown chart will be displayed here</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Campaigns and Queue Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Campaigns</CardTitle>
          </CardHeader>
          <CardContent>
            {overview?.activeCampaigns === 0 ? (
              <EmptyState
                title="No Active Campaigns"
                description="Create your first campaign to start making calls"
                action={<Button asChild><Link to="/campaigns/new">Create Campaign</Link></Button>}
              />
            ) : (
              <div className="space-y-4">
                <p className="text-muted-text">You have {overview?.activeCampaigns || 0} active campaigns</p>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Queue Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-muted-text">Queue health information will be displayed here</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Calls Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Calls</CardTitle>
        </CardHeader>
        <CardContent>
          {recentCalls.length === 0 ? (
            <EmptyState
              title="No Recent Calls"
              description="Your recent calls will appear here"
              action={<Button asChild><Link to="/campaigns/new">Create Campaign</Link></Button>}
            />
          ) : (
            <DataTable
              columns={recentCallsColumns}
              data={recentCalls}
              pagination={{ pageSize: 10 }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default DashboardPage;
