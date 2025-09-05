import React, { useState } from 'react';
import { formatRelativeTime } from '../utils/date';
import type { Service } from '../types';
import { servicesApi } from '../services/api';

interface ServicesListProps {
  services: Service[];
  onEdit: (service: Service) => void;
  onRefresh: () => void;
}

const ServicesList: React.FC<ServicesListProps> = ({ services, onEdit, onRefresh }) => {
  const [runningChecks, setRunningChecks] = useState<Set<string>>(new Set());
  const [deletingServices, setDeletingServices] = useState<Set<string>>(new Set());

  const runCheck = async (serviceId: string) => {
    if (runningChecks.has(serviceId)) return;

    setRunningChecks(prev => new Set(prev).add(serviceId));
    
    try {
      // TODO: Implement manual check trigger API endpoint
      // For now, we'll just refresh the data
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      onRefresh();
    } catch (error) {
      console.error('Error running check:', error);
    } finally {
      setRunningChecks(prev => {
        const newSet = new Set(prev);
        newSet.delete(serviceId);
        return newSet;
      });
    }
  };

  const deleteService = async (service: Service) => {
    if (!confirm(`Are you sure you want to delete "${service.name}"?`)) {
      return;
    }

    setDeletingServices(prev => new Set(prev).add(service.id));

    try {
      await servicesApi.delete(service.id);
      onRefresh();
    } catch (error: any) {
      console.error('Error deleting service:', error);
      alert(error.response?.data?.error || 'Failed to delete service');
    } finally {
      setDeletingServices(prev => {
        const newSet = new Set(prev);
        newSet.delete(service.id);
        return newSet;
      });
    }
  };

  const getStatusBadge = (status: string | null | undefined) => {
    switch (status?.toLowerCase()) {
      case 'up':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            ✅ UP
          </span>
        );
      case 'down':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            ❌ DOWN
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            ❓ UNKNOWN
          </span>
        );
    }
  };

  const getNextCheckStatus = (service: Service) => {
    if (!service.nextDueAt) return 'N/A';
    
    const nextDue = new Date(service.nextDueAt);
    const now = new Date();
    
    if (nextDue <= now) {
      return <span className="text-orange-600 font-medium">Due now</span>;
    }
    
    return formatRelativeTime(service.nextDueAt);
  };

  if (services.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <span className="text-2xl">🚀</span>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No services yet</h3>
        <p className="text-gray-500 mb-4">Get started by adding your first service to monitor.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Service
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Last Checked
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Frequency
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Next Check
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {services.map((service) => (
              <tr key={service.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {service.name}
                    </div>
                    <div className="text-sm text-gray-500 truncate max-w-xs">
                      {service.url}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(service.lastStatus)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {service.lastCheckedAt 
                    ? formatRelativeTime(service.lastCheckedAt)
                    : 'Never'
                  }
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {service.frequencyMinutes} min
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {getNextCheckStatus(service)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => runCheck(service.id)}
                    disabled={runningChecks.has(service.id)}
                    className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded text-xs disabled:opacity-50 transition-colors"
                  >
                    {runningChecks.has(service.id) ? 'Running...' : 'Run Now'}
                  </button>
                  <button
                    onClick={() => onEdit(service)}
                    className="bg-purple-100 hover:bg-purple-200 text-purple-700 px-3 py-1 rounded text-xs transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteService(service)}
                    disabled={deletingServices.has(service.id)}
                    className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-xs disabled:opacity-50 transition-colors"
                  >
                    {deletingServices.has(service.id) ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ServicesList;
