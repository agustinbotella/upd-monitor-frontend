import React, { useState } from 'react';
import type { Service, CreateServiceData, UpdateServiceData } from '../types';
import { servicesApi } from '../services/api';

interface ServiceFormProps {
  service?: Service;
  onSuccess: () => void;
  onCancel: () => void;
}

const ServiceForm: React.FC<ServiceFormProps> = ({ service, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: service?.name || '',
    url: service?.url || '',
    headersJson: service?.headersJson ? JSON.stringify(service.headersJson, null, 2) : '',
    frequencyMinutes: service?.frequencyMinutes || 5,
    ntfyChannel: service?.ntfyChannel || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate and parse headers JSON
      let parsedHeaders = null;
      if (formData.headersJson.trim()) {
        try {
          parsedHeaders = JSON.parse(formData.headersJson);
          // Validate it's an object with string keys and values
          if (typeof parsedHeaders !== 'object' || Array.isArray(parsedHeaders)) {
            throw new Error('Headers must be an object');
          }
          for (const [key, value] of Object.entries(parsedHeaders)) {
            if (typeof key !== 'string' || typeof value !== 'string') {
              throw new Error('Headers must have string keys and values');
            }
          }
        } catch {
          setError('Invalid JSON format for headers');
          setLoading(false);
          return;
        }
      }

      const payload: CreateServiceData | UpdateServiceData = {
        name: formData.name,
        url: formData.url,
        headersJson: parsedHeaders || undefined,
        frequencyMinutes: formData.frequencyMinutes,
        ntfyChannel: formData.ntfyChannel || undefined,
      };

      if (service) {
        await servicesApi.update(service.id, payload as UpdateServiceData);
      } else {
        await servicesApi.create(payload as CreateServiceData);
      }

      onSuccess();
    } catch (error: any) {
      setError(error.response?.data?.error || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            {service ? 'Edit Service' : 'Create New Service'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Service Name *
              </label>
              <input
                type="text"
                id="name"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="My API Service"
              />
            </div>

            <div>
              <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                URL *
              </label>
              <input
                type="url"
                id="url"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://api.example.com/health"
              />
              <p className="mt-1 text-sm text-gray-500">
                Must start with http:// or https://
              </p>
            </div>

            <div>
              <label htmlFor="frequencyMinutes" className="block text-sm font-medium text-gray-700 mb-2">
                Check Frequency (minutes) *
              </label>
              <input
                type="number"
                id="frequencyMinutes"
                required
                min="1"
                max="1440"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.frequencyMinutes}
                onChange={(e) => setFormData({ ...formData, frequencyMinutes: parseInt(e.target.value) })}
              />
              <p className="mt-1 text-sm text-gray-500">
                How often to check the service (1-1440 minutes)
              </p>
            </div>

            <div>
              <label htmlFor="headersJson" className="block text-sm font-medium text-gray-700 mb-2">
                Custom Headers (JSON)
              </label>
              <textarea
                id="headersJson"
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                value={formData.headersJson}
                onChange={(e) => setFormData({ ...formData, headersJson: e.target.value })}
                placeholder={`{\n  "Authorization": "Bearer token",\n  "X-API-Key": "your-key"\n}`}
              />
              <p className="mt-1 text-sm text-gray-500">
                Optional custom headers to send with requests (valid JSON object)
              </p>
            </div>

            <div>
              <label htmlFor="ntfyChannel" className="block text-sm font-medium text-gray-700 mb-2">
                Notification Channel (ntfy.sh)
              </label>
              <input
                type="text"
                id="ntfyChannel"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.ntfyChannel}
                onChange={(e) => setFormData({ ...formData, ntfyChannel: e.target.value })}
                placeholder="my-service-alerts"
              />
              <p className="mt-1 text-sm text-gray-500">
                Optional ntfy.sh channel name for notifications
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="flex justify-end space-x-4 pt-4">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 border border-transparent rounded-lg text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Saving...' : service ? 'Update Service' : 'Create Service'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ServiceForm;
