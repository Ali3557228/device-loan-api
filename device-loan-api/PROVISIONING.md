# Azure Provisioning Guide

## 1. Login to Azure
az login

## 2. Create Resource Group (CHANGE YOUR_ID to your student ID/initials)
az group create \
  --name device-loan-dev-YOUR_ID-rg \
  --location uksouth

## 3. Create Cosmos DB Account (Serverless)
az cosmosdb create \
  --resource-group device-loan-dev-YOUR_ID-rg \
  --name device-loan-dev-YOUR_ID-cosmos \
  --capacity-mode Serverless

## 4. Create Database
az cosmosdb sql database create \
  --resource-group device-loan-dev-YOUR_ID-rg \
  --account-name device-loan-dev-YOUR_ID-cosmos \
  --name device-loan-db

## 5. Create Containers
# Devices container
az cosmosdb sql container create \
  --resource-group device-loan-dev-YOUR_ID-rg \
  --account-name device-loan-dev-YOUR_ID-cosmos \
  --database device-loan-db \
  --name devices \
  --partition-key-path "/id"

# Loans container
az cosmosdb sql container create \
  --resource-group device-loan-dev-YOUR_ID-rg \
  --account-name device-loan-dev-YOUR_ID-cosmos \
  --database device-loan-db \
  --name loans \
  --partition-key-path "/id"

# Users container
az cosmosdb sql container create \
  --resource-group device-loan-dev-YOUR_ID-rg \
  --account-name device-loan-dev-YOUR_ID-cosmos \
  --database device-loan-db \
  --name users \
  --partition-key-path "/id"

## 6. Get Connection Details
# Get endpoint
az cosmosdb show \
  --resource-group device-loan-dev-YOUR_ID-rg \
  --name device-loan-dev-YOUR_ID-cosmos \
  --query "documentEndpoint" \
  --output tsv

# Get key (save this securely)
az cosmosdb keys list \
  --resource-group device-loan-dev-YOUR_ID-rg \
  --name device-loan-dev-YOUR_ID-cosmos \
  --query primaryMasterKey \
  -o tsv

## 7. Update Local Settings
Update `local.settings.json` with:
- COSMOS_ENDPOINT: Your endpoint from step 6
- COSMOS_KEY: Your key from step 6

## 8. Seed Database
npm run seed

## 9. Run Locally
npm start
