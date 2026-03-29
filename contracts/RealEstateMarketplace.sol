// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract RealEstateMarketplace is Ownable, Pausable {
    struct Property {
        uint256 id;
        string title;
        string description;
        string imageUrl;
        string location;
        uint256 priceWei;
        bool sold;
        address seller;
        address buyer;
    }

    uint256 public nextPropertyId;
    mapping(uint256 => Property) public properties;

    event PropertyAdded(uint256 indexed id, address indexed seller, uint256 priceWei);
    event PropertySold(uint256 indexed id, address indexed buyer, uint256 priceWei);

    constructor(address initialOwner) Ownable(initialOwner) {}

    function addProperty(
        string calldata title,
        string calldata description,
        string calldata imageUrl,
        string calldata location,
        uint256 priceWei
    ) external onlyOwner whenNotPaused {
        require(priceWei > 0, "Price must be greater than zero");

        uint256 propertyId = nextPropertyId;
        properties[propertyId] = Property({
            id: propertyId,
            title: title,
            description: description,
            imageUrl: imageUrl,
            location: location,
            priceWei: priceWei,
            sold: false,
            seller: owner(),
            buyer: address(0)
        });

        nextPropertyId++;
        emit PropertyAdded(propertyId, owner(), priceWei);
    }

    function buyProperty(uint256 propertyId) external payable whenNotPaused {
        Property storage p = properties[propertyId];
        require(p.id == propertyId, "Property not found");
        require(!p.sold, "Already sold");
        require(msg.value == p.priceWei, "Incorrect ETH sent");

        p.sold = true;
        p.buyer = msg.sender;

        (bool sent, ) = payable(p.seller).call{value: msg.value}("");
        require(sent, "Payment transfer failed");

        emit PropertySold(propertyId, msg.sender, msg.value);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}
