begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vision-images', 'vision-images', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "vision_images_read_own" on storage.objects for select to authenticated
using (bucket_id = 'vision-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "vision_images_insert_own" on storage.objects for insert to authenticated
with check (bucket_id = 'vision-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- No client delete or update until reference-safe cleanup is implemented.
commit;
