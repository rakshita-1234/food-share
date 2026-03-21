-- FoodShare Database Schema
-- This file contains the complete SQL schema and seed data for the food sharing application

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table for users/donors
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    phone TEXT,
    location TEXT,
    karma_points INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create categories table for food categories
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    emoji TEXT NOT NULL,
    color_class TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create food_listings table for food items
CREATE TABLE IF NOT EXISTS food_listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donor_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    donor_name TEXT NOT NULL,
    donor_avatar TEXT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    image_url TEXT,
    expiry_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    location_address TEXT,
    allergens TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'claimed', 'expired', 'cancelled')),
    karma_earned INTEGER DEFAULT 0,
    pickup_instructions TEXT,
    quantity_info TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create claims table to track food claims
CREATE TABLE IF NOT EXISTS claims (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    food_listing_id UUID REFERENCES food_listings(id) ON DELETE CASCADE,
    claimant_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    claimed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    pickup_scheduled_at TIMESTAMP WITH TIME ZONE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'picked_up', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(food_listing_id, claimant_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_food_listings_status ON food_listings(status);
CREATE INDEX IF NOT EXISTS idx_food_listings_category ON food_listings(category_id);
CREATE INDEX IF NOT EXISTS idx_food_listings_expiry ON food_listings(expiry_timestamp);
CREATE INDEX IF NOT EXISTS idx_food_listings_location ON food_listings(location_lat, location_lng);
CREATE INDEX IF NOT EXISTS idx_food_listings_donor ON food_listings(donor_id);
CREATE INDEX IF NOT EXISTS idx_claims_food_listing ON claims(food_listing_id);
CREATE INDEX IF NOT EXISTS idx_claims_claimant ON claims(claimant_id);

-- Insert categories data
INSERT INTO categories (name, display_name, emoji, color_class) VALUES
('produce', 'Produce', '🥬', 'bg-emerald-100 text-emerald-800'),
('bakery', 'Bakery', '🍞', 'bg-amber-100 text-amber-800'),
('dairy', 'Dairy', '🧀', 'bg-blue-100 text-blue-800'),
('prepared', 'Prepared', '🍝', 'bg-orange-100 text-orange-800'),
('canned', 'Canned', '🥫', 'bg-stone-200 text-stone-700'),
('other', 'Other', '📦', 'bg-muted text-muted-foreground')
ON CONFLICT (name) DO NOTHING;

-- Insert sample profiles
INSERT INTO profiles (id, email, full_name, avatar_url, phone, location, karma_points) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'maria.bakery@example.com', 'Maria Rodriguez', 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face', '+1-555-0101', 'Downtown Bakery District', 245),
('550e8400-e29b-41d4-a716-446655440002', 'green.grocer@example.com', 'Ahmed Hassan', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face', '+1-555-0102', 'Green Market Plaza', 189),
('550e8400-e29b-41d4-a716-446655440003', 'cafe.bloom@example.com', 'Sarah Chen', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face', '+1-555-0103', 'Bloom Cafe Corner', 156),
('550e8400-e29b-41d4-a716-446655440004', 'sarah.k@example.com', 'Sarah Kim', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face', '+1-555-0104', 'Riverside Apartments', 98),
('550e8400-e29b-41d4-a716-446655440005', 'community.pantry@example.com', 'Community Food Bank', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=150&h=150&fit=crop&crop=center', '+1-555-0105', 'Community Center', 312),
('550e8400-e29b-41d4-a716-446655440006', 'fruit.stand@example.com', 'Carlos Mendoza', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face', '+1-555-0106', 'Market Square', 87),
('550e8400-e29b-41d4-a716-446655440007', 'bella.ristorante@example.com', 'Bella Rossi', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face', '+1-555-0107', 'Little Italy', 203),
('550e8400-e29b-41d4-a716-446655440008', 'organic.farm@example.com', 'Emma Thompson', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face', '+1-555-0108', 'Green Valley Farm', 267),
('550e8400-e29b-41d4-a716-446655440009', 'sweet.treats@example.com', 'David Park', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face', '+1-555-0109', 'Dessert District', 178),
('550e8400-e29b-41d4-a716-446655440010', 'fresh.market@example.com', 'Fresh Market Co-op', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=150&h=150&fit=crop&crop=center', '+1-555-0110', 'Central Market', 298)
ON CONFLICT (id) DO NOTHING;

-- Insert real food listings with proper data
INSERT INTO food_listings (id, donor_id, donor_name, donor_avatar, title, description, category_id, image_url, expiry_timestamp, location_lat, location_lng, location_address, allergens, status, karma_earned, pickup_instructions, quantity_info, created_at) VALUES
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'Maria Rodriguez', 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face', 'Artisan Sourdough Bread', 'Freshly baked sourdough loaves from our morning batch. Perfect for sandwiches or toast. Made with organic flour and natural starter.', (SELECT id FROM categories WHERE name = 'bakery'), 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop', NOW() + INTERVAL '8 hours', 40.7128, -74.0060, '123 Bakery Street, Downtown', ARRAY['gluten'], 'open', 25, 'Pickup at front counter during business hours', '2 large loaves, approximately 1.5 lbs each', NOW() - INTERVAL '2 hours'),
('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'Ahmed Hassan', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face', 'Organic Vegetable Harvest Box', 'Seasonal organic vegetables including heirloom tomatoes, rainbow carrots, fresh kale, and baby spinach. Perfect for healthy meals.', (SELECT id FROM categories WHERE name = 'produce'), 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop', NOW() + INTERVAL '48 hours', 40.7589, -73.9851, '456 Market Plaza, Midtown', ARRAY[], 'open', 35, 'Available for pickup at the market stand', 'Large family box, serves 4-6 people', NOW() - INTERVAL '1 hour'),
('660e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', 'Sarah Chen', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face', 'Homemade Pasta Primavera', 'Leftover pasta primavera with seasonal vegetables, garlic, olive oil, and parmesan. Vegetarian and delicious!', (SELECT id FROM categories WHERE name = 'prepared'), 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop', NOW() + INTERVAL '4 hours', 40.7505, -73.9934, '789 Cafe Corner, Chelsea', ARRAY['gluten', 'dairy'], 'open', 20, 'Pickup from cafe kitchen entrance', '2 large trays, serves 8-10 people', NOW() - INTERVAL '30 minutes'),
('660e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440004', 'Sarah Kim', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face', 'Greek Yogurt and Cheese Assortment', 'Unopened containers of authentic Greek yogurt and artisanal cheeses. Perfect for breakfast or snacks.', (SELECT id FROM categories WHERE name = 'dairy'), 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400&h=300&fit=crop', NOW() + INTERVAL '36 hours', 40.7831, -73.9712, '321 Riverside Drive, Upper West Side', ARRAY['dairy'], 'open', 18, 'Pickup at apartment lobby', '4 yogurt containers, 2 cheese wheels', NOW() - INTERVAL '4 hours'),
('660e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440005', 'Community Food Bank', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=150&h=150&fit=crop&crop=center', 'Emergency Food Pantry Essentials', 'Assorted canned goods including beans, vegetables, soups, and fruits. All items are within expiration dates.', (SELECT id FROM categories WHERE name = 'canned'), 'https://images.unsplash.com/photo-1584263347729-70ffb6d236c1?w=400&h=300&fit=crop', NOW() + INTERVAL '180 days', 40.7282, -74.0776, '555 Community Center, Brooklyn', ARRAY[], 'open', 40, 'Pickup at food bank entrance, ID required', '25 assorted cans, mixed varieties', NOW() - INTERVAL '5 hours'),
('660e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440006', 'Carlos Mendoza', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face', 'Fresh Tropical Fruit Basket', 'Ripe bananas, mangoes, and pineapples from local farms. Perfect for smoothies or fresh eating.', (SELECT id FROM categories WHERE name = 'produce'), 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=300&fit=crop', NOW() + INTERVAL '24 hours', 40.7505, -73.9934, 'Market Square, Union Square', ARRAY[], 'claimed', 15, 'Pickup at fruit stand', '2 dozen bananas, 6 mangoes, 3 pineapples', NOW() - INTERVAL '8 hours'),
('660e8400-e29b-41d4-a716-446655440007', '550e8400-e29b-41d4-a716-446655440007', 'Bella Rossi', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face', 'Authentic Italian Meatballs', 'Homemade meatballs in marinara sauce. Made with ground beef, herbs, and our family recipe. Serves 6.', (SELECT id FROM categories WHERE name = 'prepared'), 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop', NOW() + INTERVAL '6 hours', 40.7188, -74.0000, '901 Little Italy Street', ARRAY[], 'open', 28, 'Pickup from restaurant side door', 'Large tray with 24 meatballs and sauce', NOW() - INTERVAL '3 hours'),
('660e8400-e29b-41d4-a716-446655440008', '550e8400-e29b-41d4-a716-446655440008', 'Emma Thompson', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face', 'Farm Fresh Eggs and Honey', 'Free-range eggs from our backyard chickens and raw local honey. Perfect for breakfast or baking.', (SELECT id FROM categories WHERE name = 'other'), 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&h=300&fit=crop', NOW() + INTERVAL '14 days', 40.7831, -73.9712, 'Green Valley Farm, Upstate NY', ARRAY[], 'open', 22, 'Farm pickup or delivery available', '2 dozen eggs, 3 jars of honey', NOW() - INTERVAL '6 hours'),
('660e8400-e29b-41d4-a716-446655440009', '550e8400-e29b-41d4-a716-446655440009', 'David Park', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face', 'Assorted Dessert Pastries', 'Mixed pastries including croissants, danishes, and muffins. All baked fresh this morning.', (SELECT id FROM categories WHERE name = 'bakery'), 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=300&fit=crop', NOW() + INTERVAL '12 hours', 40.7614, -73.9776, '777 Dessert District, Midtown', ARRAY['gluten', 'dairy', 'nuts'], 'open', 30, 'Pickup at bakery counter', '12 assorted pastries', NOW() - INTERVAL '2 hours'),
('660e8400-e29b-41d4-a716-446655440010', '550e8400-e29b-41d4-a716-446655440010', 'Fresh Market Co-op', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=150&h=150&fit=crop&crop=center', 'Organic Quinoa and Rice Mix', 'Premium organic grains including red quinoa, brown rice, and wild rice blend. Perfect for healthy meals.', (SELECT id FROM categories WHERE name = 'other'), 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=400&h=300&fit=crop', NOW() + INTERVAL '365 days', 40.7282, -74.0776, '888 Central Market, Brooklyn', ARRAY[], 'open', 16, 'Pickup at co-op front desk', '5 lbs mixed grains', NOW() - INTERVAL '1 hour'),
('660e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440001', 'Maria Rodriguez', 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face', 'Whole Wheat Dinner Rolls', 'Soft whole wheat rolls, perfect for dinner or sandwiches. Made with organic whole wheat flour.', (SELECT id FROM categories WHERE name = 'bakery'), 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop', NOW() + INTERVAL '24 hours', 40.7128, -74.0060, '123 Bakery Street, Downtown', ARRAY['gluten'], 'open', 12, 'Pickup at front counter', '1 dozen rolls', NOW() - INTERVAL '4 hours'),
('660e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440002', 'Ahmed Hassan', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face', 'Fresh Herb Garden Bundle', 'Mixed fresh herbs including basil, parsley, cilantro, and mint. Perfect for cooking and garnishing.', (SELECT id FROM categories WHERE name = 'produce'), 'https://images.unsplash.com/photo-1618375569909-3c8616cf09ae?w=400&h=300&fit=crop', NOW() + INTERVAL '72 hours', 40.7589, -73.9851, '456 Market Plaza, Midtown', ARRAY[], 'open', 14, 'Available at market stand', 'Large bunch of mixed herbs', NOW() - INTERVAL '30 minutes'),
('660e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440003', 'Sarah Chen', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face', 'Vegetable Fried Rice', 'Leftover vegetable fried rice with mixed vegetables, eggs, and soy sauce. Quick and easy meal!', (SELECT id FROM categories WHERE name = 'prepared'), 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop', NOW() + INTERVAL '8 hours', 40.7505, -73.9934, '789 Cafe Corner, Chelsea', ARRAY['eggs', 'soy'], 'open', 16, 'Pickup from cafe kitchen', '3 large containers, serves 6', NOW() - INTERVAL '2 hours'),
('660e8400-e29b-41d4-a716-446655440014', '550e8400-e29b-41d4-a716-446655440004', 'Sarah Kim', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face', 'Artisanal Goat Cheese', 'Small batch goat cheese from local dairy. Creamy and perfect for cheese boards or cooking.', (SELECT id FROM categories WHERE name = 'dairy'), 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&h=300&fit=crop', NOW() + INTERVAL '21 days', 40.7831, -73.9712, '321 Riverside Drive, Upper West Side', ARRAY['dairy'], 'open', 20, 'Pickup at apartment lobby', '2 small wheels, 8 oz each', NOW() - INTERVAL '6 hours'),
('660e8400-e29b-41d4-a716-446655440015', '550e8400-e29b-41d4-a716-446655440005', 'Community Food Bank', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=150&h=150&fit=crop&crop=center', 'Protein-Rich Canned Goods', 'Assorted protein sources including tuna, chicken, and beans. All within expiration dates.', (SELECT id FROM categories WHERE name = 'canned'), 'https://images.unsplash.com/photo-1541599468348-e96984315621?w=400&h=300&fit=crop', NOW() + INTERVAL '150 days', 40.7282, -74.0776, '555 Community Center, Brooklyn', ARRAY['fish'], 'open', 25, 'Pickup at food bank entrance', '15 assorted cans', NOW() - INTERVAL '3 hours');

-- Insert sample claims
INSERT INTO claims (id, food_listing_id, claimant_id, status, notes, claimed_at) VALUES
('770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440003', 'confirmed', 'Will pickup tomorrow morning', NOW() - INTERVAL '1 hour')
ON CONFLICT (food_listing_id, claimant_id) DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_food_listings_updated_at BEFORE UPDATE ON food_listings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_claims_updated_at BEFORE UPDATE ON claims FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to automatically expire food listings
CREATE OR REPLACE FUNCTION expire_old_listings()
RETURNS void AS $$
BEGIN
    UPDATE food_listings
    SET status = 'expired'
    WHERE expiry_timestamp < NOW()
    AND status = 'open';
END;
$$ LANGUAGE plpgsql;

-- Create function to calculate distance (simplified version)
CREATE OR REPLACE FUNCTION calculate_distance(lat1 float, lng1 float, lat2 float, lng2 float)
RETURNS float AS $$
DECLARE
    dlat float;
    dlng float;
    a float;
    c float;
    earth_radius float := 3959; -- miles
BEGIN
    dlat := radians(lat2 - lat1);
    dlng := radians(lng2 - lng1);
    a := sin(dlat/2)^2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng/2)^2;
    c := 2 * atan2(sqrt(a), sqrt(1-a));
    RETURN earth_radius * c;
END;
$$ LANGUAGE plpgsql;

-- Create view for active food listings with category info
CREATE OR REPLACE VIEW active_food_listings AS
SELECT
    fl.*,
    c.name as category_name,
    c.display_name as category_display_name,
    c.emoji as category_emoji,
    c.color_class as category_color_class,
    p.email as donor_email,
    p.phone as donor_phone,
    p.location as donor_location
FROM food_listings fl
LEFT JOIN categories c ON fl.category_id = c.id
LEFT JOIN profiles p ON fl.donor_id = p.id
WHERE fl.status = 'open'
AND fl.expiry_timestamp > NOW();

-- Grant permissions (adjust as needed for your setup)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
-- GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
