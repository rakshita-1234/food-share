-- Supabase Storage Setup Script
-- Run this in your Supabase SQL Editor to create the storage bucket for food images

-- Enable storage extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create the storage bucket for food images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'food-images',
  'food-images',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies to allow public access to images
-- Policy to allow anyone to view images
CREATE POLICY "Public Access for food-images"
ON storage.objects
FOR SELECT
USING ( bucket_id = 'food-images' );

-- Policy to allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload to food-images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'food-images' );

-- Policy to allow users to update their own images
CREATE POLICY "Users can update their own images"
ON storage.objects
FOR UPDATE
TO authenticated
USING ( auth.uid()::text = (storage.foldername(name))[1] );

-- Policy to allow users to delete their own images
CREATE POLICY "Users can delete their own images"
ON storage.objects
FOR DELETE
TO authenticated
USING ( auth.uid()::text = (storage.foldername(name))[1] );

-- Create a function to get public URL of images
CREATE OR REPLACE FUNCTION get_food_image_url(path TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT supabase.storage.objects.get_public_url('food-images', path)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
