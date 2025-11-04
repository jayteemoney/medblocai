import { useState } from 'react';
import { useHealthRecords } from '../hooks/useHealthRecords';
import { uploadToIPFS, uploadJSONToIPFS } from '../lib/ipfs';
import type { RecordType } from '../types';

const RECORD_TYPES: { value: RecordType; label: string }[] = [
  { value: 'consultation', label: 'Consultation' },
  { value: 'lab_result', label: 'Lab Result' },
  { value: 'prescription', label: 'Prescription' },
  { value: 'imaging', label: 'Imaging/X-Ray' },
  { value: 'other', label: 'Other' },
];

export function AddRecordForm() {
  const { addRecord, isAdding } = useHealthRecords();
  const [recordType, setRecordType] = useState<RecordType>('consultation');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!file && !notes) {
      setError('Please add a file or notes');
      return;
    }

    try {
      setUploading(true);

      let ipfsHash: string;
      if (file) {
        ipfsHash = await uploadToIPFS(file);
      } else {
        ipfsHash = await uploadJSONToIPFS({
          type: recordType,
          notes,
          timestamp: Date.now(),
        });
      }

      await addRecord(ipfsHash, recordType);

      setSuccess('Health record added successfully!');
      setNotes('');
      setFile(null);
      setRecordType('consultation');
    } catch (err: any) {
      setError(err.message || 'Failed to add record');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Health Record</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Record Type
          </label>
          <select
            value={recordType}
            onChange={(e) => setRecordType(e.target.value as RecordType)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {RECORD_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload File (Optional)
          </label>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {file && (
            <p className="mt-2 text-sm text-gray-600">
              Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Add any additional notes about this record..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={isAdding || uploading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          {uploading ? 'Uploading to IPFS...' : isAdding ? 'Adding to Blockchain...' : 'Add Record'}
        </button>
      </form>
    </div>
  );
}
