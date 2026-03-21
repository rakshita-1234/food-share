# TODO: Fix Food Sharing Issue

## Steps to implement:

1. [ ] Update .env file with Supabase credentials
2. [ ] Update Supabase client to ensure proper configuration
3. [ ] Update ShareFood.tsx to:
   - Add state for form fields
   - Create function to save food to Supabase database
   - Upload image to Supabase Storage
4. [ ] Update Feed.tsx to fetch food listings from Supabase
5. [ ] Update Explore.tsx to fetch food listings from Supabase

## Implementation Details:

### ShareFood.tsx needs:
- State variables: title, description, category, allergens, expiry, location, imageFile
- handleSubmit: save to Supabase food_listings table
- Image upload to Supabase Storage bucket

### Feed.tsx & Explore.tsx needs:
- Fetch from Supabase food_listings table
- Combine with sample data or replace entirely

