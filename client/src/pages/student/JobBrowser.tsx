import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { MapPin, DollarSign, Briefcase, Calendar } from "lucide-react";

export default function JobBrowser() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const limit = 10;

  const { data: jobs, isLoading, refetch } = trpc.student.getOpenJobs.useQuery({
    limit,
    offset: page * limit,
  });

  const applyMutation = trpc.student.applyForJob.useMutation();
  const { data: myApplications } = trpc.student.getMyApplications.useQuery();

  const appliedJobIds = new Set(myApplications?.map(app => app.jobId) || []);

  const handleApply = async (jobId: number) => {
    try {
      await applyMutation.mutateAsync({ jobId });
      toast.success("Applied successfully!");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to apply");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-gray-900">Browse Jobs</h1>
          <p className="text-gray-600">Find and apply for exciting opportunities</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8">Loading jobs...</div>
        ) : jobs && jobs.length > 0 ? (
          <>
            <div className="space-y-4">
              {jobs.map((job) => {
                const isApplied = appliedJobIds.has(job.id);
                return (
                  <Card key={job.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">{job.jobTitle}</h3>
                          <p className="text-gray-600 mb-4 line-clamp-2">{job.description}</p>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <DollarSign className="w-4 h-4" />
                              <span>{job.salary}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPin className="w-4 h-4" />
                              <span>{job.location}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Briefcase className="w-4 h-4" />
                              <span className="capitalize">{job.jobType}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(job.applicationDeadline).toLocaleDateString()}</span>
                            </div>
                          </div>

                          {job.minCgpa && (
                            <p className="text-sm text-gray-600">
                              Minimum CGPA: <span className="font-semibold">{job.minCgpa}</span>
                            </p>
                          )}
                        </div>

                        <Button
                          onClick={() => handleApply(job.id)}
                          disabled={isApplied || applyMutation.isPending}
                          className={isApplied ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"}
                        >
                          {isApplied ? "Applied" : "Apply Now"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center">
              <Button
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
                variant="outline"
              >
                Previous
              </Button>
              <span className="text-gray-600">Page {page + 1}</span>
              <Button
                onClick={() => setPage(page + 1)}
                disabled={!jobs || jobs.length < limit}
                variant="outline"
              >
                Next
              </Button>
            </div>
          </>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <p className="text-gray-600">No jobs available at the moment</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
