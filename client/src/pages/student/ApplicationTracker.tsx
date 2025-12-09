import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";

export default function ApplicationTracker() {
  const { user } = useAuth();
  const { data: applications, isLoading } = trpc.student.getMyApplications.useQuery();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "selected":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "rejected":
        return <XCircle className="w-5 h-5 text-red-600" />;
      case "interview_scheduled":
        return <AlertCircle className="w-5 h-5 text-orange-600" />;
      default:
        return <Clock className="w-5 h-5 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "selected":
        return "bg-green-50 border-green-200";
      case "rejected":
        return "bg-red-50 border-red-200";
      case "interview_scheduled":
        return "bg-orange-50 border-orange-200";
      case "shortlisted":
        return "bg-blue-50 border-blue-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "selected":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "interview_scheduled":
        return "bg-orange-100 text-orange-800";
      case "shortlisted":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-gray-900">Application Tracker</h1>
          <p className="text-gray-600">Monitor the status of all your applications</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8">Loading applications...</div>
        ) : applications && applications.length > 0 ? (
          <div className="space-y-4">
            {applications.map((app) => (
              <Card key={app.id} className={`border-2 ${getStatusColor(app.status)}`}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="mt-1">
                        {getStatusIcon(app.status)}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          Application #{app.id}
                        </h3>
                        <div className="space-y-2 text-sm text-gray-600">
                          <p>
                            <span className="font-medium">Applied on:</span> {new Date(app.appliedAt).toLocaleDateString()}
                          </p>
                          {app.shortlistedAt && (
                            <p>
                              <span className="font-medium">Shortlisted on:</span> {new Date(app.shortlistedAt).toLocaleDateString()}
                            </p>
                          )}
                          {app.interviewScheduledAt && (
                            <p>
                              <span className="font-medium">Interview scheduled on:</span> {new Date(app.interviewScheduledAt).toLocaleDateString()}
                            </p>
                          )}
                          {app.interviewDate && (
                            <p>
                              <span className="font-medium">Interview date:</span> {new Date(app.interviewDate).toLocaleDateString()}
                            </p>
                          )}
                          {app.selectedAt && (
                            <p>
                              <span className="font-medium">Selected on:</span> {new Date(app.selectedAt).toLocaleDateString()}
                            </p>
                          )}
                          {app.rejectedAt && (
                            <p>
                              <span className="font-medium">Rejected on:</span> {new Date(app.rejectedAt).toLocaleDateString()}
                            </p>
                          )}
                          {app.rejectionReason && (
                            <p>
                              <span className="font-medium">Reason:</span> {app.rejectionReason}
                            </p>
                          )}
                          {app.notes && (
                            <p>
                              <span className="font-medium">Notes:</span> {app.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex-shrink-0">
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusBadgeColor(app.status)}`}>
                        {app.status.replace(/_/g, " ").toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Timeline visualization */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center justify-between text-xs font-medium text-gray-600">
                      <div className={`flex flex-col items-center ${app.appliedAt ? "text-gray-900" : "text-gray-400"}`}>
                        <div className={`w-3 h-3 rounded-full mb-2 ${app.appliedAt ? "bg-blue-600" : "bg-gray-300"}`}></div>
                        <span>Applied</span>
                      </div>
                      <div className={`flex-1 h-1 mx-2 ${app.shortlistedAt ? "bg-blue-600" : "bg-gray-300"}`}></div>
                      <div className={`flex flex-col items-center ${app.shortlistedAt ? "text-gray-900" : "text-gray-400"}`}>
                        <div className={`w-3 h-3 rounded-full mb-2 ${app.shortlistedAt ? "bg-blue-600" : "bg-gray-300"}`}></div>
                        <span>Shortlisted</span>
                      </div>
                      <div className={`flex-1 h-1 mx-2 ${app.interviewScheduledAt ? "bg-blue-600" : "bg-gray-300"}`}></div>
                      <div className={`flex flex-col items-center ${app.interviewScheduledAt ? "text-gray-900" : "text-gray-400"}`}>
                        <div className={`w-3 h-3 rounded-full mb-2 ${app.interviewScheduledAt ? "bg-blue-600" : "bg-gray-300"}`}></div>
                        <span>Interview</span>
                      </div>
                      <div className={`flex-1 h-1 mx-2 ${app.selectedAt || app.rejectedAt ? "bg-blue-600" : "bg-gray-300"}`}></div>
                      <div className={`flex flex-col items-center ${app.selectedAt || app.rejectedAt ? "text-gray-900" : "text-gray-400"}`}>
                        <div className={`w-3 h-3 rounded-full mb-2 ${app.selectedAt ? "bg-green-600" : app.rejectedAt ? "bg-red-600" : "bg-gray-300"}`}></div>
                        <span>Result</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <p className="text-gray-600">No applications yet. Start by browsing jobs!</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
