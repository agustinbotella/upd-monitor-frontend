import React, { useMemo } from 'react';
import { parseISO, isSameDay } from 'date-fns';
import { getLast30Days } from '../utils/date';
import type { ServiceCheck, Service } from '../types';

interface UptimeChartProps {
  service: Service;
  checks: ServiceCheck[];
}

interface DayData {
  date: string;
  day: string;
  month: string;
  fullDate: Date;
  status: 'up' | 'down' | 'partial' | 'no-data';
  upCount: number;
  downCount: number;
  totalChecks: number;
  uptime: number;
}

const UptimeChart: React.FC<UptimeChartProps> = ({ service: _service, checks }) => {
  const chartData = useMemo(() => {
    const last30Days = getLast30Days();
    
    return last30Days.map((day): DayData => {
      const dayChecks = checks.filter(check => 
        isSameDay(parseISO(check.checkedAt), day.fullDate)
      );
      
      if (dayChecks.length === 0) {
        return {
          ...day,
          status: 'no-data',
          upCount: 0,
          downCount: 0,
          totalChecks: 0,
          uptime: 0,
        };
      }
      
      const upCount = dayChecks.filter(check => check.ok === true).length;
      const downCount = dayChecks.filter(check => check.ok === false).length;
      const totalChecks = dayChecks.length;
      const uptime = totalChecks > 0 ? (upCount / totalChecks) * 100 : 0;
      
      let status: DayData['status'] = 'no-data';
      if (uptime === 100) {
        status = 'up';
      } else if (uptime === 0) {
        status = 'down';
      } else {
        status = 'partial';
      }
      
      return {
        ...day,
        status,
        upCount,
        downCount,
        totalChecks,
        uptime,
      };
    });
  }, [checks]);

  const getStatusColor = (status: DayData['status']) => {
    switch (status) {
      case 'up':
        return 'bg-green-500';
      case 'down':
        return 'bg-red-500';
      case 'partial':
        return 'bg-yellow-500';
      case 'no-data':
        return 'bg-gray-200';
      default:
        return 'bg-gray-200';
    }
  };

  const getStatusText = (status: DayData['status']) => {
    switch (status) {
      case 'up':
        return 'All checks passed';
      case 'down':
        return 'All checks failed';
      case 'partial':
        return 'Some checks failed';
      case 'no-data':
        return 'No data';
      default:
        return 'Unknown';
    }
  };

  // Group days by week for mobile layout (2 rows of 15 days each)
  const weeks = [];
  for (let i = 0; i < chartData.length; i += 7) {
    weeks.push(chartData.slice(i, i + 7));
  }

  // Group days in 2 rows for mobile (15 days each)
  const mobileRows = [
    chartData.slice(0, 15),
    chartData.slice(15, 30)
  ];

  return (
    <div>
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700">Last 30 days</h4>
      </div>
      
      {/* Desktop: Single row */}
      <div className="hidden md:block">
        <div className="flex space-x-1 flex-wrap">
          {chartData.map((day) => (
            <div
              key={day.date}
              className="group relative"
            >
              <div
                className={`w-4 h-4 rounded-sm ${getStatusColor(day.status)} hover:ring-2 hover:ring-blue-300 cursor-pointer transition-all`}
                title={`${day.month} ${day.day}: ${getStatusText(day.status)} (${day.uptime.toFixed(1)}% uptime)`}
              />
              
              {/* Tooltip */}
              <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                <div className="bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-nowrap">
                  <div className="font-medium">{day.month} {day.day}</div>
                  <div>{getStatusText(day.status)}</div>
                  {day.totalChecks > 0 && (
                    <>
                      <div>{day.uptime.toFixed(1)}% uptime</div>
                      <div>{day.totalChecks} checks</div>
                    </>
                  )}
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: 2 rows of 15 days each */}
      <div className="block md:hidden">
        <div className="space-y-1">
          {mobileRows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex space-x-1 justify-start">
              {row.map((day) => (
                <div
                  key={day.date}
                  className="group relative"
                >
                  <div
                    className={`w-4 h-4 rounded-sm ${getStatusColor(day.status)} hover:ring-2 hover:ring-blue-300 cursor-pointer transition-all`}
                    title={`${day.month} ${day.day}: ${getStatusText(day.status)} (${day.uptime.toFixed(1)}% uptime)`}
                  />
                  
                  {/* Tooltip */}
                  <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    <div className="bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-nowrap">
                      <div className="font-medium">{day.month} {day.day}</div>
                      <div>{getStatusText(day.status)}</div>
                      {day.totalChecks > 0 && (
                        <>
                          <div>{day.uptime.toFixed(1)}% uptime</div>
                          <div>{day.totalChecks} checks</div>
                        </>
                      )}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      
    </div>
  );
};

export default UptimeChart;
