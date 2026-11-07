import JSZip from 'jszip';
import { StorageService } from '../services/storageService';

export const exportFullWorkspace = async (appState: any, onProgress?: (msg: string) => void) => {
  try {
    if (onProgress) onProgress('Initializing Workspace Export...');
    const zip = new JSZip();

    // 1. Add lightweight settings/state as JSON
    if (onProgress) onProgress('Packaging Settings & Brand DNA...');
    zip.file('kairos_state.json', JSON.stringify(appState, null, 2));

    // 2. Fetch all heavy assets and campaigns from IndexedDB
    if (onProgress) onProgress('Fetching Campaigns & History...');
    const assets = await StorageService.getAllAssets();
    const campaigns = await StorageService.getCampaigns();

    zip.file('kairos_campaigns.json', JSON.stringify(campaigns, null, 2));

    // 3. Create an assets folder and add images/videos
    if (onProgress) onProgress(`Processing ${assets.length} Media Assets...`);
    const assetsFolder = zip.folder('assets');
    
    // We will create a modified assets array for the index, where data URLs are replaced by file paths
    const assetIndex = [];

    if (assetsFolder) {
      for (let i = 0; i < assets.length; i++) {
        const asset = assets[i];
        const modifiedAsset = { ...asset };

        if (asset.url && asset.url.startsWith('data:')) {
          // Extract base64 data
          const parts = asset.url.split(',');
          const mimeTypeMatch = parts[0].match(/:(.*?);/);
          const base64Data = parts[1];
          
          if (base64Data && mimeTypeMatch) {
            const mimeType = mimeTypeMatch[1];
            let extension = 'bin';
            if (mimeType.includes('image/png')) extension = 'png';
            else if (mimeType.includes('image/jpeg')) extension = 'jpg';
            else if (mimeType.includes('image/webp')) extension = 'webp';
            else if (mimeType.includes('video/mp4')) extension = 'mp4';
            else if (mimeType.includes('audio')) extension = 'mp3';

            const fileName = `${asset.id}.${extension}`;
            assetsFolder.file(fileName, base64Data, { base64: true });
            
            // Update the URL in the index to point to the local file path within the ZIP
            modifiedAsset.url = `assets/${fileName}`;
          }
        }
        assetIndex.push(modifiedAsset);
      }
      
      zip.file('kairos_assets_index.json', JSON.stringify(assetIndex, null, 2));
    }

    // 4. Generate ZIP and trigger download
    if (onProgress) onProgress('Compressing Archive (This may take a moment)...');
    const content = await zip.generateAsync({ type: 'blob' });
    
    if (onProgress) onProgress('Download Starting...');
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KAIROS_Workspace_${new Date().toISOString().split('T')[0]}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Failed to export workspace:', error);
    throw error;
  }
};
