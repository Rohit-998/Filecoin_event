import lighthouse from '@lighthouse-web3/sdk';

export const uploadGameLogToLighthouse = async (replayData, signer) => {
  const apiKey = import.meta.env.VITE_APP_LIGHTHOUSE_API_KEY;
  if (!apiKey) {
    console.error("❌ Missing Lighthouse API key. Please set VITE_APP_LIGHTHOUSE_API_KEY in your .env file.");
    return null;
  }

  if (!signer) {
    console.error("❌ Wallet signer not available.");
    return null;
  }

  try {
    const walletAddress = await signer.getAddress();
    const message = await lighthouse.getAuthMessage(walletAddress);
    const signature = await signer.signMessage(message.data.message);
    
    const fileName = `replay-${Date.now()}.json`;
    const jsonString = JSON.stringify(replayData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const file = new File([blob], fileName);

    // Lighthouse SDK expects an event-like object with `target.files`
    const data = { target: { files: [file] } };
    
    console.log(`📤 Uploading ${fileName} to Lighthouse...`);
    const uploadResponse = await lighthouse.upload(data, apiKey, walletAddress, signature);
    
    const cid = uploadResponse.data.Hash;

    if (!cid) throw new Error("❌ CID not found in Lighthouse response.");

    console.log("✅ Stored successfully on Lighthouse!");
    console.log("🔗 CID:", cid);
    console.log("🔗 View at:", `https://gateway.lighthouse.storage/ipfs/${cid}`);
    
    return cid;
  } catch (error) {
    console.error("⚠️ Failed to store game replay on Lighthouse:", error);
    return null;
  }
};