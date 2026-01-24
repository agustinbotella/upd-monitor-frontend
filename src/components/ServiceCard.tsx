import React, { useState, useEffect } from 'react';
import { formatRelativeTime } from '../utils/date';
import UptimeChart from './UptimeChart';
import type { Service, ServiceCheck } from '../types';
import { servicesApi, checksApi } from '../services/api';

interface ServiceCardProps {
  service: Service;
  checks: ServiceCheck[];
  onEdit: (service: Service) => void;
  onRefresh: () => void;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service, checks, onEdit, onRefresh }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [recentChecks, setRecentChecks] = useState<ServiceCheck[]>([]);
  const [expandedChecks, setExpandedChecks] = useState<Set<string>>(new Set());

  const toggleExpanded = (checkId: string) => {
    setExpandedChecks(prev => {
      const next = new Set(prev);
      if (next.has(checkId)) {
        next.delete(checkId);
      } else {
        next.add(checkId);
      }
      return next;
    });
  };

  // Fetch recent checks for this service
  useEffect(() => {
    const fetchRecentChecks = async () => {
      try {
        const checks = await checksApi.getAll({
          serviceId: service.id,
          limit: 5
        });
        setRecentChecks(checks);
      } catch (error) {
        console.error('Error fetching recent checks:', error);
      }
    };

    fetchRecentChecks();
  }, [service.id, service.lastCheckedAt]); // Re-fetch when service updates

  // Calculate 30-day uptime percentage
  const calculateUptimePercentage = () => {
    if (checks.length === 0) return 0;
    const upChecks = checks.filter(check => check.ok === true).length;
    return (upChecks / checks.length) * 100;
  };

  const deleteService = async () => {
    if (!confirm(`Are you sure you want to delete "${service.name}"?`)) {
      return;
    }

    setIsDeleting(true);

    try {
      await servicesApi.delete(service.id);
      onRefresh();
    } catch (error: any) {
      console.error('Error deleting service:', error);
      alert(error.response?.data?.error || 'Failed to delete service');
    } finally {
      setIsDeleting(false);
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

  const getNextCheckStatus = () => {
    if (!service.nextDueAt) return 'N/A';
    
    const nextDue = new Date(service.nextDueAt);
    const now = new Date();
    
    if (nextDue <= now) {
      return <span className="text-orange-600 font-medium">Due now</span>;
    }
    
    return formatRelativeTime(service.nextDueAt);
  };

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Service Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <div className="space-y-4">
          {/* Mobile: Stack everything vertically */}
          <div className="block sm:hidden space-y-3">
            <div className="min-w-0">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900 break-words">{service.name}</h3>
                <div className="flex items-center space-x-2 flex-wrap">
                  {getStatusBadge(service.lastStatus)}
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {calculateUptimePercentage().toFixed(1)}% uptime
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-500 break-all mt-1">{service.url}</p>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => onEdit(service)}
                className="bg-purple-100 hover:bg-purple-200 text-purple-700 px-3 py-1 rounded text-sm transition-colors flex-1"
              >
                Edit
              </button>
              <button
                onClick={deleteService}
                disabled={isDeleting}
                className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-sm disabled:opacity-50 transition-colors flex-1"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>

          {/* Desktop: Original horizontal layout */}
          <div className="hidden sm:flex items-start justify-between">
            <div className="min-w-0 flex-1 pr-4">
              <div className="flex items-center space-x-2 flex-wrap mb-1">
                <h3 className="text-lg font-semibold text-gray-900 truncate">{service.name}</h3>
                {getStatusBadge(service.lastStatus)}
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {calculateUptimePercentage().toFixed(1)}% uptime
                </span>
              </div>
              <p className="text-sm text-gray-500 break-all">{service.url}</p>
            </div>
            
            <div className="flex space-x-2 flex-shrink-0">
              <button
                onClick={() => onEdit(service)}
                className="bg-purple-100 hover:bg-purple-200 text-purple-700 px-3 py-1 rounded text-sm transition-colors whitespace-nowrap"
              >
                Edit
              </button>
              <button
                onClick={deleteService}
                disabled={isDeleting}
                className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-sm disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
          
          <div className="text-sm text-gray-500 space-y-1">
            <div>Last checked: {service.lastCheckedAt ? formatRelativeTime(service.lastCheckedAt) : 'Never'}</div>
            <div>Next check: {getNextCheckStatus()}</div>
            <div>Every {service.frequencyMinutes} min</div>
          </div>
        </div>
      </div>

      {/* Uptime Chart */}
      <div className="p-4 sm:p-6">
        <UptimeChart service={service} checks={checks} />
      </div>

      {/* Recent Requests */}
      <div className="p-4 sm:p-6 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Recent Requests (Last 5)</h4>
        {recentChecks.length === 0 ? (
          <p className="text-sm text-gray-500">No recent requests available</p>
        ) : (
          <div className="space-y-2">
            {recentChecks.map((check, index) => {
              const isExpanded = expandedChecks.has(check.id);
              const hasContent = check.responseBody || check.errorText;
              return (
                <div key={check.id}>
                  <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-xs text-gray-500">#{recentChecks.length - index}</span>
                      <div className="flex items-center space-x-2">
                        {check.ok ? (
                          <span className="inline-flex items-center w-2 h-2 bg-green-400 rounded-full"></span>
                        ) : (
                          <span className="inline-flex items-center w-2 h-2 bg-red-400 rounded-full"></span>
                        )}
                        <span className="text-sm text-gray-700">
                          {check.statusCode ? `${check.statusCode}` : 'N/A'}
                        </span>
                        {hasContent && (
                          <button
                            onClick={() => toggleExpanded(check.id)}
                            className="ml-1 w-5 h-5 flex items-center justify-center text-xs font-medium text-gray-500 hover:text-gray-700 bg-gray-200 hover:bg-gray-300 rounded transition-colors"
                          >
                            {isExpanded ? '−' : '+'}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <span className="font-medium text-gray-900">
                        {check.latencyMs}ms
                      </span>
                      <span className="text-gray-500">
                        {formatRelativeTime(check.checkedAt)}
                      </span>
                    </div>
                  </div>
                  {isExpanded && hasContent && (
                    <div className="mt-1 ml-8 p-3 bg-gray-100 rounded-lg text-xs font-mono text-gray-700 whitespace-pre-wrap break-all max-h-40 overflow-y-auto">
                      {check.errorText || check.responseBody}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceCard;
