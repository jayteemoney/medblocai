const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HealthRecordRegistry", function () {
  let healthRecordRegistry;
  let owner;
  let patient1;
  let patient2;

  beforeEach(async function () {
    // Get signers
    [owner, patient1, patient2] = await ethers.getSigners();

    // Deploy contract
    const HealthRecordRegistry = await ethers.getContractFactory("HealthRecordRegistry");
    healthRecordRegistry = await HealthRecordRegistry.deploy();
    await healthRecordRegistry.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(await healthRecordRegistry.getAddress()).to.be.properAddress;
    });

    it("Should start with zero total records", async function () {
      expect(await healthRecordRegistry.totalRecords()).to.equal(0);
    });
  });

  describe("Adding Records", function () {
    it("Should add a record successfully", async function () {
      const ipfsHash = "QmTestHash123";
      const recordType = "consultation";

      await expect(
        healthRecordRegistry.connect(patient1).addRecord(ipfsHash, recordType)
      )
        .to.emit(healthRecordRegistry, "RecordAdded")
        .withArgs(patient1.address, ipfsHash, recordType, await time.latest() + 1, 0);

      expect(await healthRecordRegistry.getRecordCount(patient1.address)).to.equal(1);
      expect(await healthRecordRegistry.totalRecords()).to.equal(1);
    });

    it("Should reject empty IPFS hash", async function () {
      await expect(
        healthRecordRegistry.connect(patient1).addRecord("", "consultation")
      ).to.be.revertedWith("IPFS hash cannot be empty");
    });

    it("Should reject empty record type", async function () {
      await expect(
        healthRecordRegistry.connect(patient1).addRecord("QmTestHash", "")
      ).to.be.revertedWith("Record type cannot be empty");
    });

    it("Should allow multiple records for same patient", async function () {
      await healthRecordRegistry.connect(patient1).addRecord("QmHash1", "consultation");
      await healthRecordRegistry.connect(patient1).addRecord("QmHash2", "lab_result");
      await healthRecordRegistry.connect(patient1).addRecord("QmHash3", "prescription");

      expect(await healthRecordRegistry.getRecordCount(patient1.address)).to.equal(3);
    });

    it("Should track records separately for different patients", async function () {
      await healthRecordRegistry.connect(patient1).addRecord("QmHash1", "consultation");
      await healthRecordRegistry.connect(patient2).addRecord("QmHash2", "lab_result");

      expect(await healthRecordRegistry.getRecordCount(patient1.address)).to.equal(1);
      expect(await healthRecordRegistry.getRecordCount(patient2.address)).to.equal(1);
      expect(await healthRecordRegistry.totalRecords()).to.equal(2);
    });
  });

  describe("Retrieving Records", function () {
    beforeEach(async function () {
      // Add some test records
      await healthRecordRegistry.connect(patient1).addRecord("QmHash1", "consultation");
      await healthRecordRegistry.connect(patient1).addRecord("QmHash2", "lab_result");
    });

    it("Should retrieve a specific record", async function () {
      const record = await healthRecordRegistry.getRecord(patient1.address, 0);

      expect(record.ipfsHash).to.equal("QmHash1");
      expect(record.recordType).to.equal("consultation");
      expect(record.patient).to.equal(patient1.address);
    });

    it("Should retrieve all records for a patient", async function () {
      const records = await healthRecordRegistry.getAllRecords(patient1.address);

      expect(records.length).to.equal(2);
      expect(records[0].ipfsHash).to.equal("QmHash1");
      expect(records[1].ipfsHash).to.equal("QmHash2");
    });

    it("Should retrieve the latest record for caller", async function () {
      const latestRecord = await healthRecordRegistry.connect(patient1).getMyLatestRecord();

      expect(latestRecord.ipfsHash).to.equal("QmHash2");
      expect(latestRecord.recordType).to.equal("lab_result");
    });

    it("Should revert when getting non-existent record index", async function () {
      await expect(
        healthRecordRegistry.getRecord(patient1.address, 999)
      ).to.be.revertedWith("Record index out of bounds");
    });

    it("Should revert when caller has no records", async function () {
      await expect(
        healthRecordRegistry.connect(patient2).getMyLatestRecord()
      ).to.be.revertedWith("No records found for caller");
    });

    it("Should correctly check if patient has records", async function () {
      expect(await healthRecordRegistry.hasRecords(patient1.address)).to.be.true;
      expect(await healthRecordRegistry.hasRecords(patient2.address)).to.be.false;
    });
  });

  describe("Record Count", function () {
    it("Should return zero for patient with no records", async function () {
      expect(await healthRecordRegistry.getRecordCount(patient2.address)).to.equal(0);
    });

    it("Should increment record count correctly", async function () {
      expect(await healthRecordRegistry.getRecordCount(patient1.address)).to.equal(0);

      await healthRecordRegistry.connect(patient1).addRecord("QmHash1", "consultation");
      expect(await healthRecordRegistry.getRecordCount(patient1.address)).to.equal(1);

      await healthRecordRegistry.connect(patient1).addRecord("QmHash2", "lab_result");
      expect(await healthRecordRegistry.getRecordCount(patient1.address)).to.equal(2);
    });
  });
});

// Helper to get the latest block timestamp
const time = {
  latest: async () => {
    const block = await ethers.provider.getBlock("latest");
    return block.timestamp;
  }
};
