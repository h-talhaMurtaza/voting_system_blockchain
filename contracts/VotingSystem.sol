// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title VotingSystem
 * @author ChainVote
 * @notice A decentralized voting platform where anyone can create polls
 *         with on-chain voter eligibility based on wallet addresses.
 */
contract VotingSystem {
    // ─────────────────────────────────────────────────────────────
    //  Structs
    // ─────────────────────────────────────────────────────────────

    /// @notice Metadata for a single voting poll.
    struct Poll {
        uint256 id;
        string title;
        string description;
        address creator;
        uint256 startTime;  // Unix timestamp
        uint256 endTime;    // Unix timestamp
        bool exists;
    }

    /// @notice A candidate / option inside a poll.
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    // ─────────────────────────────────────────────────────────────
    //  State
    // ─────────────────────────────────────────────────────────────

    /// @dev Auto-incrementing poll counter (starts at 1).
    uint256 private _pollCount;

    /// @notice pollId => Poll metadata
    mapping(uint256 => Poll) public polls;

    /// @notice pollId => list of candidates
    mapping(uint256 => Candidate[]) private _candidates;

    /// @notice pollId => voter address => isEligible
    mapping(uint256 => mapping(address => bool)) private _eligibleVoters;

    /// @notice pollId => voter address => hasVoted
    mapping(uint256 => mapping(address => bool)) private _hasVoted;

    // ─────────────────────────────────────────────────────────────
    //  Events
    // ─────────────────────────────────────────────────────────────

    /// @notice Emitted when a new poll is created.
    event PollCreated(
        uint256 indexed pollId,
        address indexed creator,
        string title,
        uint256 startTime,
        uint256 endTime
    );

    /// @notice Emitted when a vote is cast.
    event VoteCast(
        uint256 indexed pollId,
        address indexed voter,
        uint256 candidateIndex
    );

    // ─────────────────────────────────────────────────────────────
    //  Write Functions
    // ─────────────────────────────────────────────────────────────

    /**
     * @notice Create a new voting poll.
     */
    function createPoll(
        string calldata title,
        string calldata description,
        string[] calldata candidateNames,
        uint256 startTime,
        uint256 endTime,
        address[] calldata voterAddresses
    ) external returns (uint256 pollId) {
        require(bytes(title).length > 0, "Title cannot be empty");
        require(candidateNames.length >= 2, "At least 2 candidates required");
        require(startTime < endTime, "Start time must be before end time");
        require(endTime > block.timestamp, "End time must be in the future");
        require(voterAddresses.length > 0, "At least one voter required");

        _pollCount++;
        pollId = _pollCount;

        polls[pollId] = Poll({
            id:          pollId,
            title:       title,
            description: description,
            creator:     msg.sender,
            startTime:   startTime,
            endTime:     endTime,
            exists:      true
        });

        for (uint256 i = 0; i < candidateNames.length; i++) {
            _candidates[pollId].push(Candidate({
                id:        i,
                name:      candidateNames[i],
                voteCount: 0
            }));
        }

        for (uint256 i = 0; i < voterAddresses.length; i++) {
            require(voterAddresses[i] != address(0), "Invalid voter address");
            _eligibleVoters[pollId][voterAddresses[i]] = true;
        }

        emit PollCreated(pollId, msg.sender, title, startTime, endTime);
    }

    /**
     * @notice Cast a vote for a candidate in a poll.
     */
    function castVote(uint256 pollId, uint256 candidateIndex) external {
        Poll storage poll = polls[pollId];
        require(poll.exists, "Poll does not exist");
        require(block.timestamp >= poll.startTime, "Voting has not started yet");
        require(block.timestamp <= poll.endTime,   "Voting has ended");
        require(_eligibleVoters[pollId][msg.sender], "You are not an eligible voter");
        require(!_hasVoted[pollId][msg.sender],      "You have already voted");
        require(candidateIndex < _candidates[pollId].length, "Invalid candidate index");

        _hasVoted[pollId][msg.sender] = true;
        _candidates[pollId][candidateIndex].voteCount++;

        emit VoteCast(pollId, msg.sender, candidateIndex);
    }

    // ─────────────────────────────────────────────────────────────
    //  Read Functions
    // ─────────────────────────────────────────────────────────────

    function getPoll(uint256 pollId)
        external
        view
        returns (
            uint256 id,
            string memory title,
            string memory description,
            address creator,
            uint256 startTime,
            uint256 endTime
        )
    {
        Poll storage poll = polls[pollId];
        require(poll.exists, "Poll does not exist");
        return (poll.id, poll.title, poll.description, poll.creator, poll.startTime, poll.endTime);
    }

    function getCandidates(uint256 pollId)
        external
        view
        returns (Candidate[] memory)
    {
        require(polls[pollId].exists, "Poll does not exist");
        return _candidates[pollId];
    }

    function isEligibleVoter(uint256 pollId, address voter)
        external
        view
        returns (bool)
    {
        return _eligibleVoters[pollId][voter];
    }

    function hasUserVoted(uint256 pollId, address voter)
        external
        view
        returns (bool)
    {
        return _hasVoted[pollId][voter];
    }

    function getResults(uint256 pollId)
        external
        view
        returns (Candidate[] memory)
    {
        Poll storage poll = polls[pollId];
        require(poll.exists, "Poll does not exist");
        require(block.timestamp > poll.endTime, "Poll has not ended yet");
        return _candidates[pollId];
    }

    function getPollCount() external view returns (uint256) {
        return _pollCount;
    }
}
