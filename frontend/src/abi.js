export const MARKETPLACE_ABI = [
  'function addProperty(string title,string description,string imageUrl,string location,uint256 priceWei) external',
  'function buyProperty(uint256 propertyId) external payable',
  'function properties(uint256) view returns (uint256 id,string title,string description,string imageUrl,string location,uint256 priceWei,bool sold,address seller,address buyer)'
];
