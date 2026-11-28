-- Participa 2.6.0 — v22: a pasta pública aceita os vídeos MP4 das páginas animadas exportadas do Canva
update storage.buckets set file_size_limit = 52428800,
  allowed_mime_types = array['application/pdf','image/jpeg','image/png','image/webp','image/gif',
    'audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/aac','audio/ogg','audio/webm','audio/wav','audio/x-wav',
    'video/mp4','video/webm','video/quicktime']
  where id = 'publico';
