import { useHealthRecords } from '../hooks/useHealthRecords';
import { getIPFSUrl } from '../lib/ipfs';
import type { HealthRecord } from '../types';

export function RecordsList() {
  const { records, loadingRecords, recordCount } = useHealthRecords();

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRecordTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      consultation: 'Consultation',
      lab_result: 'Lab Result',
      prescription: 'Prescription',
      imaging: 'Imaging/X-Ray',
      other: 'Other',
    };
    return types[type] || type;
  };

  const getRecordTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      consultation: 'bg-blue-100 text-blue-800',
      lab_result: 'bg-green-100 text-green-800',
      prescription: 'bg-purple-100 text-purple-800',
      imaging: 'bg-orange-100 text-orange-800',
      other: 'bg-gray-100 text-gray-800',
    };
    return colors[type] || colors.other;
  };

  if (loadingRecords) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">My Health Records</h2>
        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
          {recordCount} {recordCount === 1 ? 'Record' : 'Records'}
        </span>
      </div>

      {records.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No health records</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by adding your first health record.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((record: HealthRecord, index: number) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getRecordTypeColor(
                        record.recordType
                      )}`}
                    >
                      {getRecordTypeLabel(record.recordType)}
                    </span>
                    <span className="text-sm text-gray-500">{formatDate(record.timestamp)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    IPFS: <code className="bg-gray-100 px-2 py-1 rounded text-xs">{record.ipfsHash.substring(0, 20)}...</code>
                  </p>
                </div>
                <a
                  href={getIPFSUrl(record.ipfsHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-4 inline-flex items-center px-4 py-2 border border-blue-600 text-sm font-medium rounded-md text-blue-600 bg-white hover:bg-blue-50 transition-colors"
                >
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  View File
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
