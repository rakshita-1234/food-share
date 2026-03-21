# TODO: Fix Product Image Not Showing on Home Page

## Problem
When adding a product in the home page (Index.tsx), the product image is not shown because:
1. Index.tsx was using static SAMPLE_LISTINGS instead of fetching from database
2. The category mapping needed to join with categories table

## Tasks Completed

- [x] 1. Update Index.tsx to fetch from Supabase database
- [x] 2. Fix category mapping in Index.tsx (join with categories table)
- [x] 3. Fix category mapping in Feed.tsx for consistency (already done)

## Summary of Changes

### Index.tsx Changes:
1. Added Supabase import and useEffect to fetch data
2. Added state for `listings` and `loading`
3. Added database query with category join
4. Added proper category mapping from `category_id` to category name
5. Added loading indicator while fetching data
6. Falls back to SAMPLE_LISTINGS if database is empty or has errors

### Feed.tsx:
- Already had the correct implementation with database fetching and category join

Now when users add products via ShareFood.tsx, they will:
1. Be saved to the Supabase database with the image_url
2. Appear on the home page (Index.tsx) with the product image displayed correctly
