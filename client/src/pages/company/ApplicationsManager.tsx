import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { useParams, useLocation } from "wouter";
import { CheckCircle, XCircle, Clock } from "lucide-react";

export default function ApplicationsManager() {
  const { user } = useAuth();
  const params = useParams();
  const [, setLocation] = useLocation();
  const jobId = parseInt(params?.jobId || "0");

  const { data: applications, isLoading, refetch } = trpc.company.getApplications.useQuery({ jobId });
  const updateMutation = trpc.company.updateApplicationStatus.useMutation();

  const [selectedApp, setSelectedApp] = useState<number | null>(null);
  const [updateForm, setUpdateForm] = useState({
    status: "applied" as "applied" | "shortlisted" | "interview_scheduled" | "selected" | "rejected",
    interviewDate: "",
    rejectionReason: "",
  });

  const handleUpdateStatus = async (applicationId: number) => {
    try {
      await updateMutation.mutateAsync({
        applicationId,
        status: updateForm.status,
        interviewDate: updateForm.interviewDate ? new Date(updateForm.interviewDate) : undefined,
        rejectionReason: updateForm.rejectionReason || undefined,
      });
      toast.success("Application status updated");
      setSelectedApp(null);
      refetch();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const getStatusColor = (status: string) => {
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
          <Button variant="outline" onClick={() => setLocation("/jobs")} className="w-fit">
            ← Back to Jobs
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Job Applications</h1>
          <p className="text-gray-600">Manage applications for this job posting</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8">Loading applications...</div>
        ) : applications && applications.length > 0 ? (
          <div className="space-y-4">
            {applications.map((app) => (
              <Card
                key={app.id}
                className={`border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow ${
                  selectedApp === app.id ? "ring-2 ring-blue-500" : ""
                }`}
                onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Application #{app.id}</h3>
                      <p className="text-sm text-gray-600">Applied on {new Date(app.appliedAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(app.status)}`}>
                      {app.status.replace(/_/g, " ").toUpperCase()}
                    </span>
                  </div>

                  {selectedApp === app.id && (
                    <div className="border-t pt-6 space-y-6">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor={`status-${app.id}`}>Update Status</Label>
                          <select
                            id={`status-${app.id}`}
                            value={updateForm.status}
                            onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value as any })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="applied">Applied</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="interview_scheduled">Interview Scheduled</option>
                            <option value="selected">Selected</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>

                        {(updateForm.status as string) === "interview_scheduled" && (
                          <div className="space-y-2">
                            <Label htmlFor={`interviewDate-${app.id}`}>Interview Date</Label>
                            <Input
                              id={`interviewDate-${app.id}`}
                              type="date"
                              value={updateForm.interviewDate}
                              onChange={(e) => setUpdateForm({ ...updateForm, interviewDate: e.target.value })}
                            />
                          </div>
                        )}

                        {(updateForm.status as string) === "rejected" && (
                          <div className="space-y-2">
                            <Label htmlFor={`rejectionReason-${app.id}`}>Rejection Reason</Label>
                            <Textarea
                              id={`rejectionReason-${app.id}`}
                              value={updateForm.rejectionReason}
                              onChange={(e) => setUpdateForm({ ...updateForm, rejectionReason: e.target.value })}
                              placeholder="Optional: Provide feedback to the applicant"
                              rows={3}
                            />
                          </div>
                        )}

                        <Button
                          onClick={() => handleUpdateStatus(app.id)}
                          className="bg-blue-600 hover:bg-blue-700"
                          disabled={updateMutation.isPending}
                        >
                          {updateMutation.isPending ? "Updating..." : "Update Status"}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <p className="text-gray-600">No applications for this job yet</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
