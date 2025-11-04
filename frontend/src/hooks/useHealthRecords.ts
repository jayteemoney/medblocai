import { useReadContract, useWriteContract, useAccount } from 'wagmi';
import { useQueryClient } from '@tanstack/react-query';
import contractData from '../contracts/HealthRecordRegistry.json';
import type { HealthRecord } from '../types';

const CONTRACT_ADDRESS = contractData.address as `0x${string}`;
const CONTRACT_ABI = contractData.abi;

export function useHealthRecords() {
  const { address } = useAccount();
  const queryClient = useQueryClient();

  // Read: Get all records for connected user
  const { data: records, isLoading: loadingRecords, refetch } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getAllRecords',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  // Read: Get record count
  const { data: recordCount } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getRecordCount',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  // Write: Add new record
  const { writeContractAsync, isPending: isAdding } = useWriteContract();

  const addRecord = async (ipfsHash: string, recordType: string) => {
    if (!address) throw new Error('Wallet not connected');

    const hash = await writeContractAsync({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'addRecord',
      args: [ipfsHash, recordType],
    });

    // Refetch records after transaction
    await queryClient.invalidateQueries({ queryKey: ['readContract'] });
    await refetch();

    return hash;
  };

  return {
    records: (records as HealthRecord[]) || [],
    recordCount: recordCount ? Number(recordCount) : 0,
    loadingRecords,
    isAdding,
    addRecord,
    refetch,
  };
}
