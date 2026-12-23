import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// Keeps track of all assets the gateway knows about.
// In a real system assets come from a DB or an OPC UA browse.
// Here they are loaded from assets.json, which acts as the gateway config.

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS_JSON_PATH = join(__dirname, '..', 'assets.json');

let assets = [];
let tags = [];

export function initAssetRegistry() {
    const raw = readFileSync(ASSETS_JSON_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed.assets || !Array.isArray(parsed.assets) || parsed.assets.length === 0) {
        throw new Error('assets.json must contain a non-empty "assets" array');
    }
    assets = parsed.assets;

    for (const asset of assets) {
        if (!Array.isArray(asset.tags)) {
            throw new Error(`Asset ${asset.id} must have a "tags" array`);
        }
    }
    // Flatten tags and remember which asset each tag belongs to.
    tags = assets.flatMap(asset =>
        asset.tags.map(tag => ({ ...tag, assetId: asset.id }))
    );
    console.log(`📦 Asset registry initialized: ${assets.length} assets, ${tags.length} tags (assets.json)`);
    return { assets, tags };
}

export function getAssets() {
    return assets;
}

export function getTags() {
    return tags;
}

export function getAssetIds() {
    return assets.map(a => a.id);
}

export function getAsset(assetId) {
    return assets.find(a => a.id === assetId) ?? null;
}
