// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title HealthRecordRegistry
 * @dev Store health record IPFS hashes on-chain for patient data integrity
 * @notice This contract enables patients to own and control their health records
 */
contract HealthRecordRegistry {

    // Structure to store health record metadata
    struct HealthRecord {
        string ipfsHash;        // IPFS content identifier (CID)
        uint256 timestamp;      // When the record was added
        address patient;        // Patient's wallet address
        string recordType;      // Type of record (e.g., "consultation", "lab_result", "prescription")
    }

    // Mapping from patient address to their health records
    mapping(address => HealthRecord[]) private patientRecords;

    // Mapping to track total records across all patients
    uint256 public totalRecords;

    // Events
    event RecordAdded(
        address indexed patient,
        string ipfsHash,
        string recordType,
        uint256 timestamp,
        uint256 recordIndex
    );

    event RecordAccessed(
        address indexed patient,
        address indexed accessor,
        uint256 recordIndex,
        uint256 timestamp
    );

    /**
     * @dev Add a new health record for the caller
     * @param _ipfsHash The IPFS hash of the encrypted health record
     * @param _recordType The type of health record being stored
     */
    function addRecord(string memory _ipfsHash, string memory _recordType) public {
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        require(bytes(_recordType).length > 0, "Record type cannot be empty");

        HealthRecord memory newRecord = HealthRecord({
            ipfsHash: _ipfsHash,
            timestamp: block.timestamp,
            patient: msg.sender,
            recordType: _recordType
        });

        patientRecords[msg.sender].push(newRecord);
        totalRecords++;

        uint256 recordIndex = patientRecords[msg.sender].length - 1;

        emit RecordAdded(
            msg.sender,
            _ipfsHash,
            _recordType,
            block.timestamp,
            recordIndex
        );
    }

    /**
     * @dev Get the total number of records for a specific patient
     * @param _patient The address of the patient
     * @return The number of records for the patient
     */
    function getRecordCount(address _patient) public view returns (uint256) {
        return patientRecords[_patient].length;
    }

    /**
     * @dev Get a specific health record for a patient
     * @param _patient The address of the patient
     * @param _index The index of the record in the patient's record array
     * @return The health record at the specified index
     */
    function getRecord(address _patient, uint256 _index)
        public
        view
        returns (HealthRecord memory)
    {
        require(_index < patientRecords[_patient].length, "Record index out of bounds");
        return patientRecords[_patient][_index];
    }

    /**
     * @dev Get all records for a specific patient
     * @param _patient The address of the patient
     * @return An array of all health records for the patient
     */
    function getAllRecords(address _patient)
        public
        view
        returns (HealthRecord[] memory)
    {
        return patientRecords[_patient];
    }

    /**
     * @dev Get the latest record for the caller
     * @return The most recent health record
     */
    function getMyLatestRecord() public view returns (HealthRecord memory) {
        require(patientRecords[msg.sender].length > 0, "No records found for caller");
        uint256 lastIndex = patientRecords[msg.sender].length - 1;

        emit RecordAccessed(msg.sender, msg.sender, lastIndex, block.timestamp);

        return patientRecords[msg.sender][lastIndex];
    }

    /**
     * @dev Check if a patient has any records
     * @param _patient The address of the patient
     * @return True if the patient has at least one record
     */
    function hasRecords(address _patient) public view returns (bool) {
        return patientRecords[_patient].length > 0;
    }
}
