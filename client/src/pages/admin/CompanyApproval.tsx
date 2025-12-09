import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle, XCircle } from "lucide-react";

export default function CompanyApproval() {
  const { user } = useAuth();
  const { data: companies, isLoading, refetch } = trpc.admin.getAllCompanies.useQuery({ limit: 50 });
  const approveMutation = trpc.admin.approveCompany.useMutation();

  const handleApprove = async (companyId: number) => {
    try {
      await approveMutation.mutateAsync({ companyId });
      toast.success("Company approved successfully");
      refetch();
    } catch (error) {
      toast.error("Failed to approve company");
    }
  };

  const pendingCompanies = companies?.filter(c => !c.isApproved) || [];
  const approvedCompanies = companies?.filter(c => c.isApproved) || [];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-gray-900">Company Approval</h1>
          <p className="text-gray-600">Review and approve company registrations</p>
        </div>

        {/* Pending Approvals */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <XCircle className="w-5 h-5 text-orange-600" />
              Pending Approvals ({pendingCompanies.length})
            </CardTitle>
            <CardDescription>Companies awaiting approval</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading companies...</div>
            ) : pendingCompanies.length > 0 ? (
              <div className="space-y-4">
                {pendingCompanies.map((company) => (
                  <div key={company.id} className="p-4 border border-orange-200 bg-orange-50 rounded-lg">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{company.companyName}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          <p><span className="font-medium">Industry:</span> {company.industry}</p>
                          <p><span className="font-medium">Location:</span> {company.city}, {company.country}</p>
                          <p><span className="font-medium">Website:</span> {company.website || "N/A"}</p>
                          <p><span className="font-medium">Phone:</span> {company.phone}</p>
                          <p><span className="font-medium">HR Contact:</span> {company.hrContactName}</p>
                          <p><span className="font-medium">HR Email:</span> {company.hrContactEmail}</p>
                        </div>
                        {company.description && (
                          <p className="text-sm text-gray-600 mt-3">
                            <span className="font-medium">Description:</span> {company.description}
                          </p>
                        )}
                      </div>
                      <Button
                        onClick={() => handleApprove(company.id)}
                        className="bg-green-600 hover:bg-green-700 flex-shrink-0"
                        disabled={approveMutation.isPending}
                      >
                        {approveMutation.isPending ? "Approving..." : "Approve"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-600">
                No pending approvals
              </div>
            )}
          </CardContent>
        </Card>

        {/* Approved Companies */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Approved Companies ({approvedCompanies.length})
            </CardTitle>
            <CardDescription>Companies that have been approved</CardDescription>
          </CardHeader>
          <CardContent>
            {approvedCompanies.length > 0 ? (
              <div className="space-y-4">
                {approvedCompanies.map((company) => (
                  <div key={company.id} className="p-4 border border-green-200 bg-green-50 rounded-lg">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{company.companyName}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          <p><span className="font-medium">Industry:</span> {company.industry}</p>
                          <p><span className="font-medium">Location:</span> {company.city}, {company.country}</p>
                          <p><span className="font-medium">Website:</span> {company.website || "N/A"}</p>
                          <p><span className="font-medium">Phone:</span> {company.phone}</p>
                          <p><span className="font-medium">HR Contact:</span> {company.hrContactName}</p>
                          <p><span className="font-medium">Approved:</span> {company.approvedAt ? new Date(company.approvedAt).toLocaleDateString() : "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <span className="px-4 py-2 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                          APPROVED
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-600">
                No approved companies yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
