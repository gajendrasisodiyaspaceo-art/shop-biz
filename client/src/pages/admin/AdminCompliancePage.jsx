import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Users, UserCheck, Clock, Activity } from 'lucide-react';
import { getComplianceDashboardApi } from '../../services/adminService';

export default function AdminCompliancePage() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getComplianceDashboardApi()
      .then(({ data: res }) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  if (!data) return <div className="text-center py-10 text-gray-400">{t('common.noData')}</div>;

  const verificationRate = parseFloat(data.verificationRate || 0).toFixed(1);
  const actionBreakdown = data.actionBreakdown || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <ShieldCheck size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">Compliance Dashboard</h1>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-[20px] p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Users size={16} className="text-blue-600" />
            </div>
            <p className="text-sm text-gray-500 font-medium">Total Users</p>
          </div>
          <p className="text-2xl font-bold font-heading">{data.totalUsers?.toLocaleString() || 0}</p>
        </div>

        <div className="bg-white rounded-[20px] p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
              <UserCheck size={16} className="text-green-600" />
            </div>
            <p className="text-sm text-gray-500 font-medium">Verified Users</p>
          </div>
          <p className="text-2xl font-bold font-heading">{data.verifiedUsers?.toLocaleString() || 0}</p>
        </div>

        <div className="bg-white rounded-[20px] p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
              <Clock size={16} className="text-amber-600" />
            </div>
            <p className="text-sm text-gray-500 font-medium">Pending Verifications</p>
          </div>
          <p className="text-2xl font-bold font-heading">{data.pendingVerifications?.toLocaleString() || 0}</p>
        </div>

        <div className="bg-white rounded-[20px] p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
              <ShieldCheck size={16} className="text-purple-600" />
            </div>
            <p className="text-sm text-gray-500 font-medium">Verification Rate</p>
          </div>
          <p className="text-2xl font-bold font-heading">{verificationRate}%</p>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-primary-500 h-2 rounded-full transition-all"
              style={{ width: `${Math.min(parseFloat(verificationRate), 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Stats */}
        <div className="bg-white rounded-[20px] p-6 space-y-4">
          <h3 className="font-heading font-bold text-sm">Activity Overview</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F6F7F8] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={16} className="text-primary-600" />
                <p className="text-xs text-gray-500 font-medium">Recent Logins</p>
              </div>
              <p className="text-xl font-bold font-heading">{data.recentLogins?.toLocaleString() || 0}</p>
            </div>
            <div className="bg-[#F6F7F8] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={16} className="text-indigo-600" />
                <p className="text-xs text-gray-500 font-medium">Total Audit Logs</p>
              </div>
              <p className="text-xl font-bold font-heading">{data.totalAuditLogs?.toLocaleString() || 0}</p>
            </div>
          </div>
        </div>

        {/* Action Breakdown */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">Action Breakdown</h3>
          {actionBreakdown.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 text-xs">
                    <th className="text-start pb-3 font-medium">Action</th>
                    <th className="text-start pb-3 font-medium">Count</th>
                    <th className="text-start pb-3 font-medium">Distribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(() => {
                    const maxCount = Math.max(...actionBreakdown.map((a) => parseInt(a.count || 0)), 1);
                    return actionBreakdown.map((item, i) => {
                      const count = parseInt(item.count || 0);
                      const pct = (count / maxCount) * 100;
                      return (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="py-3">
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize bg-indigo-50 text-indigo-600">
                              {item.action}
                            </span>
                          </td>
                          <td className="py-3 font-medium">{count.toLocaleString()}</td>
                          <td className="py-3 w-40">
                            <div className="w-full bg-gray-100 rounded-full h-1.5">
                              <div
                                className="bg-primary-500 h-1.5 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
