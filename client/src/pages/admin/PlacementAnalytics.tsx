import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Users, DollarSign, Briefcase } from "lucide-react";

export default function PlacementAnalytics() {
  const { user } = useAuth();
  const { data: stats } = trpc.admin.getPlacementStats.useQuery();
  const { data: salaryStats } = trpc.admin.getSalaryStats.useQuery();
  const { data: placements } = trpc.admin.getAllPlacements.useQuery({ limit: 100 });

  // Prepare data for charts
  const placementData = [
    {
      name: "Placed",
      value: stats?.placedStudents || 0,
      fill: "#10b981",
    },
    {
      name: "Not Placed",
      value: (stats?.totalStudents || 0) - (stats?.placedStudents || 0),
      fill: "#ef4444",
    },
  ];

  const salaryRangeData = [
    {
      range: "Below 5L",
      count: placements?.filter(p => parseFloat(p.salary.toString()) < 500000).length || 0,
    },
    {
      range: "5L - 10L",
      count: placements?.filter(p => {
        const s = parseFloat(p.salary.toString());
        return s >= 500000 && s < 1000000;
      }).length || 0,
    },
    {
      range: "10L - 15L",
      count: placements?.filter(p => {
        const s = parseFloat(p.salary.toString());
        return s >= 1000000 && s < 1500000;
      }).length || 0,
    },
    {
      range: "15L - 20L",
      count: placements?.filter(p => {
        const s = parseFloat(p.salary.toString());
        return s >= 1500000 && s < 2000000;
      }).length || 0,
    },
    {
      range: "Above 20L",
      count: placements?.filter(p => parseFloat(p.salary.toString()) >= 2000000).length || 0,
    },
  ];

  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-gray-900">Placement Analytics</h1>
          <p className="text-gray-600">Detailed insights into placement statistics and trends</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Total Students</CardTitle>
              <Users className="w-4 h-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats?.totalStudents || 0}</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Placed Students</CardTitle>
              <TrendingUp className="w-4 h-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats?.placedStudents || 0}</div>
              <p className="text-xs text-gray-600 mt-1">
                {stats?.placementRate ? `${stats.placementRate.toFixed(1)}%` : "0%"} rate
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Average Salary</CardTitle>
              <DollarSign className="w-4 h-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                ₹{salaryStats?.averageSalary ? (salaryStats.averageSalary / 100000).toFixed(1) : 0}L
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Total Placements</CardTitle>
              <Briefcase className="w-4 h-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats?.totalPlacements || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Placement Status Pie Chart */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Placement Status Distribution</CardTitle>
            <CardDescription>Breakdown of placed vs unplaced students</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={placementData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {placementData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Salary Range Distribution */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Salary Range Distribution</CardTitle>
            <CardDescription>Number of placements by salary range</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salaryRangeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Salary Statistics */}
        {salaryStats && (
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle>Salary Statistics</CardTitle>
              <CardDescription>Comprehensive salary analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Minimum Salary</p>
                  <p className="text-3xl font-bold text-gray-900">
                    ₹{(salaryStats.minSalary / 100000).toFixed(1)}L
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Average Salary</p>
                  <p className="text-3xl font-bold text-gray-900">
                    ₹{(salaryStats.averageSalary / 100000).toFixed(1)}L
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Maximum Salary</p>
                  <p className="text-3xl font-bold text-gray-900">
                    ₹{(salaryStats.maxSalary / 100000).toFixed(1)}L
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
