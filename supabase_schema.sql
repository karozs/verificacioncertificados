-- Create a table for certificates
create table certificates (
  id uuid default gen_random_uuid() primary key,
  student_name text not null,
  course_name text not null,
  registration_code text not null unique,
  issue_date date not null default current_date,
  certificate_url text not null, -- URL to the file in Storage
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table certificates enable row level security;

-- Create policies
-- Allow everyone to read certificates (for verification)
create policy "Public certificates are viewable by everyone"
  on certificates for select
  using ( true );

-- Allow authenticated users (admin) to insert certificates
-- For simplicity in this demo, we might allow anon insert or setup a specific admin role.
-- If you want to secure upload, you'd need Auth. For now, let's allow anon insert for the demo if you skip Auth.
create policy "Enable insert for authenticated users only"
  on certificates for insert
  with check ( auth.role() = 'authenticated' );

-- If you are not using Supabase Auth yet and want to test upload freely:
-- create policy "Enable insert for everyone" on certificates for insert with check (true);

-- Storage bucket
insert into storage.buckets (id, name, public) values ('certificates', 'certificates', true);

-- Storage policies
create policy "Give public access to certificates"
  on storage.objects for select
  using ( bucket_id = 'certificates' );

create policy "Enable upload for authenticated users"
  on storage.objects for insert
  with check ( bucket_id = 'certificates' and auth.role() = 'authenticated' );
