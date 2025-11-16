// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title VotingSystem
 * @dev A tamper-evident voting system with commit-reveal scheme
 */
contract VotingSystem {
    enum ElectionStatus { Created, Open, Closed, Tallied }
    
    struct Election {
        uint256 id;
        string name;
        string description;
        uint256 startTime;
        uint256 endTime;
        ElectionStatus status;
        bool exists;
    }
    
    struct VoteCommit {
        bytes32 commitment;
        bool revealed;
        bool exists;
    }
    
    struct VoteReveal {
        string choice;
        bytes32 salt;
        uint256 timestamp;
        bool exists;
    }
    
    // Election mapping
    mapping(uint256 => Election) public elections;
    mapping(uint256 => mapping(address => VoteCommit)) public voteCommits;
    mapping(uint256 => mapping(address => VoteReveal)) public voteReveals;
    mapping(uint256 => mapping(string => uint256)) public tallies;
    mapping(uint256 => mapping(address => bool)) public registeredVoters;
    mapping(uint256 => address[]) public voterList;
    
    uint256 public electionCount;
    address public admin;
    
    event ElectionCreated(uint256 indexed electionId, string name);
    event ElectionOpened(uint256 indexed electionId);
    event ElectionClosed(uint256 indexed electionId);
    event VoterRegistered(uint256 indexed electionId, address voter);
    event VoteCommitted(uint256 indexed electionId, address voter, bytes32 commitment);
    event VoteRevealed(uint256 indexed electionId, address voter, string choice);
    event TallyUpdated(uint256 indexed electionId, string choice, uint256 count);
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier validElection(uint256 _electionId) {
        require(elections[_electionId].exists, "Election does not exist");
        _;
    }
    
    constructor() {
        admin = msg.sender;
        electionCount = 0;
    }
    
    /**
     * @dev Create a new election
     */
    function createElection(
        string memory _name,
        string memory _description,
        uint256 _startTime,
        uint256 _endTime
    ) public onlyAdmin returns (uint256) {
        electionCount++;
        elections[electionCount] = Election({
            id: electionCount,
            name: _name,
            description: _description,
            startTime: _startTime,
            endTime: _endTime,
            status: ElectionStatus.Created,
            exists: true
        });
        
        emit ElectionCreated(electionCount, _name);
        return electionCount;
    }
    
    /**
     * @dev Open an election for voting
     */
    function openElection(uint256 _electionId) public onlyAdmin validElection(_electionId) {
        require(
            elections[_electionId].status == ElectionStatus.Created,
            "Election must be in Created status"
        );
        elections[_electionId].status = ElectionStatus.Open;
        emit ElectionOpened(_electionId);
    }
    
    /**
     * @dev Close an election
     */
    function closeElection(uint256 _electionId) public onlyAdmin validElection(_electionId) {
        require(
            elections[_electionId].status == ElectionStatus.Open,
            "Election must be Open"
        );
        elections[_electionId].status = ElectionStatus.Closed;
        emit ElectionClosed(_electionId);
    }
    
    /**
     * @dev Register an eligible voter
     */
    function registerVoter(uint256 _electionId, address _voter) 
        public 
        onlyAdmin 
        validElection(_electionId) 
    {
        require(!registeredVoters[_electionId][_voter], "Voter already registered");
        registeredVoters[_electionId][_voter] = true;
        voterList[_electionId].push(_voter);
        emit VoterRegistered(_electionId, _voter);
    }
    
    /**
     * @dev Batch register voters
     */
    function registerVotersBatch(uint256 _electionId, address[] memory _voters) 
        public 
        onlyAdmin 
        validElection(_electionId) 
    {
        for (uint256 i = 0; i < _voters.length; i++) {
            if (!registeredVoters[_electionId][_voters[i]]) {
                registeredVoters[_electionId][_voters[i]] = true;
                voterList[_electionId].push(_voters[i]);
                emit VoterRegistered(_electionId, _voters[i]);
            }
        }
    }
    
    /**
     * @dev Commit a vote (privacy phase)
     */
    function castVote(uint256 _electionId, bytes32 _commitment) 
        public 
        validElection(_electionId) 
    {
        require(
            elections[_electionId].status == ElectionStatus.Open,
            "Election must be Open"
        );
        require(
            registeredVoters[_electionId][msg.sender],
            "Voter not registered"
        );
        require(
            !voteCommits[_electionId][msg.sender].exists,
            "Vote already committed"
        );
        require(
            block.timestamp >= elections[_electionId].startTime &&
            block.timestamp <= elections[_electionId].endTime,
            "Outside voting period"
        );
        
        voteCommits[_electionId][msg.sender] = VoteCommit({
            commitment: _commitment,
            revealed: false,
            exists: true
        });
        
        emit VoteCommitted(_electionId, msg.sender, _commitment);
    }
    
    /**
     * @dev Reveal a vote after election is closed
     */
    function revealVote(
        uint256 _electionId,
        string memory _choice,
        bytes32 _salt
    ) public validElection(_electionId) {
        require(
            elections[_electionId].status == ElectionStatus.Closed,
            "Election must be Closed"
        );
        require(
            voteCommits[_electionId][msg.sender].exists,
            "No vote committed"
        );
        require(
            !voteCommits[_electionId][msg.sender].revealed,
            "Vote already revealed"
        );
        
        bytes32 commitment = keccak256(abi.encodePacked(_choice, _salt));
        require(
            commitment == voteCommits[_electionId][msg.sender].commitment,
            "Invalid reveal: commitment mismatch"
        );
        
        voteCommits[_electionId][msg.sender].revealed = true;
        voteReveals[_electionId][msg.sender] = VoteReveal({
            choice: _choice,
            salt: _salt,
            timestamp: block.timestamp,
            exists: true
        });
        
        tallies[_electionId][_choice]++;
        
        emit VoteRevealed(_electionId, msg.sender, _choice);
        emit TallyUpdated(_electionId, _choice, tallies[_electionId][_choice]);
    }
    
    /**
     * @dev Get election details
     */
    function getElection(uint256 _electionId) 
        public 
        view 
        validElection(_electionId) 
        returns (
            uint256 id,
            string memory name,
            string memory description,
            uint256 startTime,
            uint256 endTime,
            ElectionStatus status
        ) 
    {
        Election memory election = elections[_electionId];
        return (
            election.id,
            election.name,
            election.description,
            election.startTime,
            election.endTime,
            election.status
        );
    }
    
    /**
     * @dev Get tally for a specific choice
     */
    function getTally(uint256 _electionId, string memory _choice) 
        public 
        view 
        validElection(_electionId) 
        returns (uint256) 
    {
        return tallies[_electionId][_choice];
    }
    
    /**
     * @dev Check if voter is registered
     */
    function isVoterRegistered(uint256 _electionId, address _voter) 
        public 
        view 
        validElection(_electionId) 
        returns (bool) 
    {
        return registeredVoters[_electionId][_voter];
    }
    
    /**
     * @dev Check if voter has committed a vote
     */
    function hasCommittedVote(uint256 _electionId, address _voter) 
        public 
        view 
        validElection(_electionId) 
        returns (bool) 
    {
        return voteCommits[_electionId][_voter].exists;
    }
    
    /**
     * @dev Check if voter has revealed a vote
     */
    function hasRevealedVote(uint256 _electionId, address _voter) 
        public 
        view 
        validElection(_electionId) 
        returns (bool) 
    {
        return voteCommits[_electionId][_voter].revealed;
    }
    
    /**
     * @dev Get total registered voters for an election
     */
    function getRegisteredVoterCount(uint256 _electionId) 
        public 
        view 
        validElection(_electionId) 
        returns (uint256) 
    {
        return voterList[_electionId].length;
    }
}
