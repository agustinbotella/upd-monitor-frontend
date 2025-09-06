import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import ServiceCard from '../components/ServiceCard';
import ServiceForm from '../components/ServiceForm';
import { servicesApi, checksApi } from '../services/api';
import { getDateRange } from '../utils/date';
import type { Service, ServiceCheck } from '../types';

const Dashboard: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [serviceChecks, setServiceChecks] = useState<Record<string, ServiceCheck[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState<Service | undefined>(undefined);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError('');

        // Fetch services
        const servicesData = await servicesApi.getAll();
        setServices(servicesData);

        // Fetch last 30 days of checks for each service
        const { from, to } = getDateRange(30);
        const serviceCheckPromises = servicesData.map(async (service) => {
          const checks = await checksApi.getAll({
            serviceId: service.id,
            from,
            to
          });
          return { serviceId: service.id, checks };
        });

        const serviceCheckResults = await Promise.all(serviceCheckPromises);
        const serviceChecksMap = serviceCheckResults.reduce((acc, { serviceId, checks }) => {
          acc[serviceId] = checks;
          return acc;
        }, {} as Record<string, ServiceCheck[]>);

        setServiceChecks(serviceChecksMap);
      } catch (error: any) {
        console.error('Error fetching dashboard data:', error);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const refreshData = async () => {
    // Re-fetch data without showing loading state
    try {
      const servicesData = await servicesApi.getAll();
      setServices(servicesData);

      // Fetch last 30 days of checks for each service
      const { from, to } = getDateRange(30);
      const serviceCheckPromises = servicesData.map(async (service) => {
        const checks = await checksApi.getAll({
          serviceId: service.id,
          from,
          to
        });
        return { serviceId: service.id, checks };
      });

      const serviceCheckResults = await Promise.all(serviceCheckPromises);
      const serviceChecksMap = serviceCheckResults.reduce((acc, { serviceId, checks }) => {
        acc[serviceId] = checks;
        return acc;
      }, {} as Record<string, ServiceCheck[]>);

      setServiceChecks(serviceChecksMap);
    } catch (error: any) {
      console.error('Error refreshing data:', error);
    }
  };

  const handleCreateService = () => {
    setEditingService(undefined);
    setShowServiceForm(true);
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    setShowServiceForm(true);
  };

  const handleServiceFormSuccess = async () => {
    setShowServiceForm(false);
    setEditingService(undefined);
    await refreshData();
  };

  const handleServiceFormCancel = () => {
    setShowServiceForm(false);
    setEditingService(undefined);
  };

  if (error) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg inline-block">
            {error}
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
          <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
            <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4 min-w-0 flex-1 pr-0 sm:pr-4">
              <div className="flex items-center space-x-2 min-w-0">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse flex-shrink-0"></div>
                <span className="text-base sm:text-lg font-semibold text-gray-900 break-words">
                  Monitoring {services.length} service{services.length !== 1 ? 's' : ''}
                </span>
              </div>
              {services.length > 0 && (
                <div className="text-sm text-gray-500">
                  {services.filter(service => service.lastStatus?.toLowerCase() === 'up').length} of {services.length} services up
                </div>
              )}
            </div>
            <button
              onClick={handleCreateService}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 w-full sm:w-auto flex-shrink-0"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Add Service</span>
            </button>
          </div>
        </div>


        {/* Services */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Services
          </h2>
          
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow animate-pulse">
                  <div className="p-4 sm:p-6 border-b border-gray-200">
                    {/* Mobile skeleton layout */}
                    <div className="block sm:hidden space-y-3">
                      <div className="space-y-2">
                        <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                        <div className="flex items-center space-x-2">
                          <div className="h-6 bg-gray-200 rounded w-16"></div>
                          <div className="h-6 bg-gray-200 rounded w-20"></div>
                        </div>
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                      </div>
                      <div className="flex space-x-2">
                        <div className="h-8 bg-gray-200 rounded flex-1"></div>
                        <div className="h-8 bg-gray-200 rounded flex-1"></div>
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="h-4 bg-gray-200 rounded w-32"></div>
                        <div className="h-4 bg-gray-200 rounded w-28"></div>
                        <div className="h-4 bg-gray-200 rounded w-24"></div>
                      </div>
                    </div>

                    {/* Desktop skeleton layout */}
                    <div className="hidden sm:flex items-center justify-between">
                      <div className="flex items-center space-x-4 flex-1">
                        <div>
                          <div className="h-5 bg-gray-200 rounded w-48 mb-2"></div>
                          <div className="h-4 bg-gray-200 rounded w-64"></div>
                        </div>
                        <div className="h-6 bg-gray-200 rounded w-16"></div>
                        <div className="h-6 bg-gray-200 rounded w-20"></div>
                      </div>
                      <div className="flex space-x-2 flex-shrink-0">
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                        <div className="h-8 bg-gray-200 rounded w-20"></div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 sm:p-6">
                    <div className="mb-4">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </div>
                    {/* Desktop chart skeleton */}
                    <div className="hidden md:block">
                      <div className="flex space-x-1">
                        {[...Array(30)].map((_, dayIndex) => (
                          <div key={dayIndex} className="w-4 h-4 bg-gray-200 rounded-sm"></div>
                        ))}
                      </div>
                    </div>
                    {/* Mobile chart skeleton - 2 rows of 15 */}
                    <div className="block md:hidden">
                      <div className="space-y-1">
                        <div className="flex space-x-1">
                          {[...Array(15)].map((_, dayIndex) => (
                            <div key={dayIndex} className="w-4 h-4 bg-gray-200 rounded-sm"></div>
                          ))}
                        </div>
                        <div className="flex space-x-1">
                          {[...Array(15)].map((_, dayIndex) => (
                            <div key={dayIndex + 15} className="w-4 h-4 bg-gray-200 rounded-sm"></div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-2xl">🚀</span>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No services yet</h3>
              <p className="text-gray-500 mb-4">Get started by adding your first service to monitor.</p>
              <button 
                onClick={handleCreateService}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Add Your First Service
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {services.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  checks={serviceChecks[service.id] || []}
                  onEdit={handleEditService}
                  onRefresh={refreshData}
                />
              ))}
            </div>
          )}
        </div>

        {/* Service Form Modal */}
        {showServiceForm && (
          <ServiceForm
            service={editingService}
            onSuccess={handleServiceFormSuccess}
            onCancel={handleServiceFormCancel}
          />
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
