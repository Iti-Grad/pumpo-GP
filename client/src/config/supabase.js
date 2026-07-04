import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const uploadProgressPhoto = async (file, slot) => {
  const cleanName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
  const fileName  = `progress/${Date.now()}-${slot}-${cleanName}`;

  const { data, error } = await supabase.storage
    .from(import.meta.env.VITE_SUPABASE_PROGRESS_BUCKET)
    .upload(fileName, file, {
      contentType: file.type,
      upsert: true,
    });

  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data: { publicUrl } } = supabase.storage
    .from(import.meta.env.VITE_SUPABASE_PROGRESS_BUCKET)
    .getPublicUrl(fileName);

  return publicUrl;
};