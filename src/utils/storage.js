export const storeGameReplay = async (replayData) => {
  const filebaseToken = import.meta.env.VITE_APP_FILEBASE_TOKEN;

  if (!filebaseToken) {
    console.error("❌ Missing Filebase token. Please set VITE_APP_FILEBASE_TOKEN in your .env file.");
    return null;
  }

  const fileName = `replay-${Date.now()}.json`;
  const jsonString = JSON.stringify(replayData, null, 2);
  const file = new File([jsonString], fileName, { type: "application/json" });

  const formData = new FormData();
  formData.append("file", file);

  const url = "https://rpc.filebase.io/api/v0/add"; // ✅ Correct IPFS upload endpoint

  const headers = new Headers();
  headers.append("Authorization", `Bearer ${filebaseToken}`);

  const requestOptions = {
    method: "POST",
    headers,
    body: formData,
  };

  try {
    console.log(`📤 Uploading ${fileName} to Filebase IPFS...`);
    const response = await fetch(url, requestOptions);
    const text = await response.text();

    if (!response.ok) {
      throw new Error(`❌ Filebase ${response.status}: ${text}`);
    }

    const data = JSON.parse(text);
    const cid = data.Hash; // ✅ Filebase IPFS returns { Name, Hash, Size }

    if (!cid) throw new Error("❌ CID not found in Filebase response.");

    console.log("✅ Stored successfully on Filebase IPFS!");
    console.log("🔗 CID:", cid);
    return cid;
  } catch (error) {
    console.error("⚠️ Failed to store game replay on Filebase:", error.message);
    return null;
  }
};
