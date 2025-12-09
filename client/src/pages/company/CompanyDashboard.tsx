import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Briefcase, Users, CheckCircle, Clock } from "lucide-react";

export default function CompanyDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: jobs, isLoading } = trpc.company.getMyJobPostings.useQuery();

  const stats = [
    {
      title: "Job Postings",
      value: jobs?.length || 0,
      icon: Briefcase,
      color: "text-blue-600",
    },
    {
      title: "Open Positions",
      value: jobs?.filter(j => j.status === "open").length || 0,
      icon: Clock,
      color: "text-orange-600",
    },
    {
      title: "Closed Postings",
      value: jobs?.filter(j => j.status === "closed").length || 0,
      icon: CheckCircle,
      color: "text-green-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-gray-900">Company Dashboard</h1>
          <p className="text-gray-600">Manage your job postings and recruitment process</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700">{stat.title}</CardTitle>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Job Postings */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold">Job Postings</CardTitle>
              <CardDescription>Your active and closed job postings</CardDescription>
            </div>
            <Button onClick={() => setLocation("/jobs")} className="bg-blue-600 hover:bg-blue-700">
              Post New Job
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Loading job postings...</div>
            ) : jobs && jobs.length > 0 ? (
              <div className="space-y-4">
                {jobs.slice(0, 5).map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{job.jobTitle}</p>
                      <p className="text-sm text-gray-600">{job.position} positions • {job.location}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        job.status === "open" ? "bg-green-100 text-green-800" :
                        job.status === "closed" ? "bg-gray-100 text-gray-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {job.status.toUpperCase()}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setLocation(`/applications/${job.id}`)}
                      >
                        View Applications
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">No job postings yet</p>
                <Button onClick={() => setLocation("/jobs")} className="bg-blue-600 hover:bg-blue-700">
                  Post Your First Job
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation("/profile")}>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Users className="w-4 h-4" />
                Company Profile
              </CardTitle>
              <CardDescription>Update company information</CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation("/jobs")}>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Post Job
              </CardTitle>
              <CardDescription>Create new job posting</CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4" />
                View Analytics
              </CardTitle>
              <CardDescription>Hiring statistics</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
