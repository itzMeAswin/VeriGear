const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function saveLocallyFallback(buffer, mimetype = 'image/jpeg') {
  const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });

  const ext = mimetype.includes('png') ? 'png' : mimetype.includes('webp') ? 'webp' : 'jpg';
  const filename = `verigear_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(uploadsDir, filename), buffer);

  const baseUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
  return `${baseUrl}/uploads/${filename}`;
}

async function uploadToCloudinary(buffer, mimetype = 'image/jpeg') {
  const rawCloud = (process.env.CLOUDINARY_CLOUD_NAME || '').trim().replace(/^["']|["']$/g, '');
  const cloudName = !rawCloud || rawCloud === 'cloudinary_key' ? 'c4jq6sx3' : rawCloud;
  const uploadPreset = (process.env.CLOUDINARY_UPLOAD_PRESET || '').trim().replace(/^["']|["']$/g, '');
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim().replace(/^["']|["']$/g, '');

  const formData = new FormData();
  formData.append('file', new Blob([buffer], { type: mimetype }), 'gadget.jpg');

  if (uploadPreset) {
    formData.append('upload_preset', uploadPreset);
  } else {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'verigear_listings';
    const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(toSign).digest('hex');

    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('folder', folder);
    formData.append('signature', signature);
  }

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      headers: { 'User-Agent': 'VeriGear-Marketplace/1.0' },
      body: formData,
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.secure_url) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      if (process.env.NODE_ENV === 'production') {
        throw new Error(`Cloudinary upload failed (${res.status}): ${msg}`);
      }
      console.warn(`Cloudinary returned ${res.status} (${msg}) — saving locally in dev.`);
      return saveLocallyFallback(buffer, mimetype);
    }

    console.log('Cloudinary 200 OK:', data.secure_url);
    return data.secure_url;
  } catch (err) {
    if (process.env.NODE_ENV === 'production') {
      throw err;
    }
    console.warn('Cloudinary unreachable — saving locally in dev:', err.message);
    return saveLocallyFallback(buffer, mimetype);
  }
}

module.exports = { uploadToCloudinary };