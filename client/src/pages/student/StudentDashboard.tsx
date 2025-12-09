import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Briefcase, FileText, CheckCircle, Clock } from "lucide-react";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: applications, isLoading } = trpc.student.getMyApplications.useQuery();

  const stats = [
    {
      title: "Applications",
      value: applications?.length || 0,
      icon: Briefcase,
      color: "text-blue-600",
    },
    {
      title: "Shortlisted",
      value: applications?.filter(a => a.status === "shortlisted").length || 0,
      icon: CheckCircle,
      color: "text-green-600",
    },
    {
      title: "Interviews",
      value: applications?.filter(a => a.status === "interview_scheduled").length || 0,
      icon: Clock,
      color: "text-orange-600",
    },
    {
      title: "Selected",
      value: applications?.filter(a => a.status === "selected").length || 0,
      icon: FileText,
      color: "text-purple-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name}</h1>
          <p className="text-gray-600">Track your placement journey and manage applications</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

        {/* Recent Applications */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Recent Applications</CardTitle>
            <CardDescription>Your latest job applications and their status</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Loading applications...</div>
            ) : applications && applications.length > 0 ? (
              <div className="space-y-4">
                {applications.slice(0, 5).map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">Job Application #{app.id}</p>
                      <p className="text-sm text-gray-600">Applied on {new Date(app.appliedAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        app.status === "selected" ? "bg-green-100 text-green-800" :
                        app.status === "shortlisted" ? "bg-blue-100 text-blue-800" :
                        app.status === "interview_scheduled" ? "bg-orange-100 text-orange-800" :
                        app.status === "rejected" ? "bg-red-100 text-red-800" :
                        "bg-gray-100 text-gray-800"
                      }`}>
                        {app.status.replace(/_/g, " ").toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">No applications yet</p>
                <Button onClick={() => setLocation("/jobs")} className="bg-blue-600 hover:bg-blue-700">
                  Browse Jobs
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
                <FileText className="w-4 h-4" />
                Complete Profile
              </CardTitle>
              <CardDescription>Update your profile and skills</CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation("/jobs")}>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Browse Jobs
              </CardTitle>
              <CardDescription>Find and apply for jobs</CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation("/applications")}>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Track Status
              </CardTitle>
              <CardDescription>Monitor your applications</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
