import { setSetting } from "./server/db";

async function seed() {
  console.log("Initializing administrator-configurable payment settings...");

  // Deliberately blank until the administrator enters verified, legitimate remittance credentials.
  // CELEBRITY MEET never fabricates bank coordinates or cryptocurrency wallets.
  const bankDetails = {
    accountHolder: "",
    bank: "",
    accountNumber: "",
    routingSwift: "",
    instructions: ""
  };

  const cryptoWallets = [
    { asset: "BTC", name: "Bitcoin", network: "Bitcoin Mainnet", walletAddress: "" },
    { asset: "ETH", name: "Ethereum", network: "ERC-20 (Ethereum Mainnet)", walletAddress: "" },
    { asset: "SOL", name: "Solana", network: "Solana Mainnet-Beta", walletAddress: "" },
    { asset: "POL", name: "Polygon (POL)", network: "Polygon POS", walletAddress: "" }
  ];

  await setSetting("bank_transfer_config", JSON.stringify(bankDetails), "Enter verified official Bank Wire & ACH Transfer details before enabling remittances.");
  await setSetting("crypto_wallets_config", JSON.stringify(cryptoWallets), "Enter verified cryptocurrency addresses before enabling digital-asset remittances.");

  console.log("Blank administrator payment settings initialized successfully.");
  process.exit(0);
}

seed().catch(err => {
  console.error("Setting initialization failed:", err);
  process.exit(1);
});
