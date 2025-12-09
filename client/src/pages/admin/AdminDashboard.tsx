import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Users, Building2, TrendingUp, BarChart3 } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: stats } = trpc.admin.getPlacementStats.useQuery();
  const { data: salaryStats } = trpc.admin.getSalaryStats.useQuery();
  const { data: placements } = trpc.admin.getAllPlacements.useQuery({ limit: 50 });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">Monitor placement statistics and manage the system</p>
        </div>

        {/* Key Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Total Students</CardTitle>
              <Users className="w-4 h-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats?.totalStudents || 0}</div>
              <p className="text-xs text-gray-600 mt-1">Registered students</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Placed Students</CardTitle>
              <TrendingUp className="w-4 h-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats?.placedStudents || 0}</div>
              <p className="text-xs text-gray-600 mt-1">
                {stats?.placementRate ? `${stats.placementRate.toFixed(1)}%` : "0%"} placement rate
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Avg Salary</CardTitle>
              <BarChart3 className="w-4 h-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                ₹{salaryStats?.averageSalary ? (salaryStats.averageSalary / 100000).toFixed(1) : 0}L
              </div>
              <p className="text-xs text-gray-600 mt-1">Average CTC</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Total Placements</CardTitle>
              <Building2 className="w-4 h-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats?.totalPlacements || 0}</div>
              <p className="text-xs text-gray-600 mt-1">Placement records</p>
            </CardContent>
          </Card>
        </div>

        {/* Salary Range */}
        {salaryStats && (
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle>Salary Statistics</CardTitle>
              <CardDescription>Salary range across all placements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Minimum Salary</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{(salaryStats.minSalary / 100000).toFixed(1)}L
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Average Salary</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{(salaryStats.averageSalary / 100000).toFixed(1)}L
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Maximum Salary</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{(salaryStats.maxSalary / 100000).toFixed(1)}L
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Placements */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold">Recent Placements</CardTitle>
              <CardDescription>Latest placement records</CardDescription>
            </div>
            <Button onClick={() => setLocation("/analytics")} className="bg-blue-600 hover:bg-blue-700">
              View Analytics
            </Button>
          </CardHeader>
          <CardContent>
            {placements && placements.length > 0 ? (
              <div className="space-y-4">
                {placements.slice(0, 5).map((placement) => (
                  <div key={placement.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">Placement #{placement.id}</p>
                      <p className="text-sm text-gray-600">
                        {placement.designation} • ₹{(parseFloat(placement.salary.toString()) / 100000).toFixed(1)}L CTC
                      </p>
                    </div>
                    <p className="text-sm text-gray-600">
                      {new Date(placement.placementDate).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-600">No placements yet</div>
            )}
          </CardContent>
        </Card>

        {/* Management Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation("/companies")}>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Approve Companies
              </CardTitle>
              <CardDescription>Review and approve company registrations</CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation("/analytics")}>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                View Analytics
              </CardTitle>
              <CardDescription>Detailed placement analytics</CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                System Settings
              </CardTitle>
              <CardDescription>Configure system parameters</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
