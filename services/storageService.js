const crypto = require('crypto');
const path = require('path');
const { supabase, SUPABASE_BUCKET } = require('../config/supabase');

function sanitizeFilename(originalName) {
  const baseName = path.basename(originalName || 'image');
  const sanitized = baseName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .toLowerCase()
    .replace(/^[._]+|[._]+$/g, '');

  return sanitized || 'image';
}

function ensureSupabaseClient() {
  if (!supabase) {
    const err = new Error('Supabase Storage client is not configured');
    err.statusCode = 500;
    throw err;
  }
}

async function uploadImage(file, reportId) {
  ensureSupabaseClient();

  if (!file || !file.buffer) {
    const err = new Error('Valid image file buffer is required');
    err.statusCode = 400;
    throw err;
  }

  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const storagePath = `reports/${reportId}/${uniqueSuffix}-${sanitizeFilename(file.originalname)}`;

  const { error: uploadError } = await supabase.storage
    .from(SUPABASE_BUCKET)
    .upload(storagePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (uploadError) {
    const err = new Error(`Failed to upload image: ${uploadError.message}`);
    err.statusCode = 502;
    throw err;
  }

  const { data } = supabase.storage
    .from(SUPABASE_BUCKET)
    .getPublicUrl(storagePath);

  return {
    imageUrl: data.publicUrl,
    storagePath,
  };
}

async function deleteImage(storagePath) {
  ensureSupabaseClient();

  if (!storagePath) {
    const err = new Error('Storage path is required');
    err.statusCode = 400;
    throw err;
  }

  const { error } = await supabase.storage
    .from(SUPABASE_BUCKET)
    .remove([storagePath]);

  if (error) {
    const err = new Error(`Failed to delete image: ${error.message}`);
    err.statusCode = 502;
    throw err;
  }

  return true;
}

module.exports = {
  uploadImage,
  deleteImage,
  sanitizeFilename,
};
