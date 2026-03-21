import { supabase } from "@/integrations/supabase/client";

/**
 * Post type from the posts table
 */
export interface Post {
  id: string;
  food_name: string;
  description: string;
  image_url: string;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Result type for fetching posts
 */
export interface FetchPostsResult {
  success: boolean;
  data?: Post[];
  error?: string;
}

/**
 * Result type for the uploadAndSavePost function
 */
export interface PostUploadResult {
  success: boolean;
  data?: {
    id: string;
    food_name: string;
    description: string;
    image_url: string;
    created_at: string;
  };
  error?: string;
}

/**
 * Result type for image upload
 */
export interface ImageUploadResult {
  success: boolean;
  publicUrl?: string;
  error?: string;
}

/**
 * Fetches all posts from the 'posts' table
 * 
 * @returns Promise<FetchPostsResult> - The result containing posts array or error
 */
export async function fetchPosts(): Promise<FetchPostsResult> {
  try {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching posts:", error);
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      data: data || [],
    };
  } catch (error) {
    console.error("Fetch posts exception:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error during fetch",
    };
  }
}

/**
 * Generates a public URL from an image path stored in the 'food-images' storage bucket
 * 
 * @param imagePath - The path of the image in the storage bucket (e.g., 'posts/image.jpg')
 * @param bucketName - The storage bucket name (default: 'food-images')
 * @returns string - The public URL of the image, or empty string if path is empty
 */
export function getImageUrl(imagePath: string, bucketName: string = "food-images"): string {
  if (!imagePath) {
    return "";
  }

  // If it's already a full URL, return it directly
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  // Generate public URL from storage bucket
  const { data } = supabase.storage.from(bucketName).getPublicUrl(imagePath);
  
  return data?.publicUrl || "";
}

/**
 * Uploads an image file to Supabase Storage and returns the public URL
 * 
 * @param file - The image file from HTML input (enctype="multipart/form-data")
 * @param bucketName - The storage bucket name (default: 'food-images')
 * @returns Promise<ImageUploadResult> - The result containing public URL or error
 */
export async function uploadImageToStorage(
  file: File,
  bucketName: string = "food-images"
): Promise<ImageUploadResult> {
  try {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      return {
        success: false,
        error: "Invalid file type. Please select an image file (JPEG, PNG, etc.)",
      };
    }

    // Generate unique file name
    const fileExt = file.name.split(".").pop();
    const randomId = Math.random().toString(36).substring(2, 15);
    const fileName = `${randomId}.${fileExt}`;
    const filePath = `posts/${fileName}`;

    // Upload to Supabase Storage
    const { data, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return {
        success: false,
        error: uploadError.message,
      };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    return {
      success: true,
      publicUrl: urlData.publicUrl,
    };
  } catch (error) {
    console.error("Image upload exception:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error during image upload",
    };
  }
}

/**
 * Saves a food post to the posts table
 * 
 * @param foodName - The name/title of the food item
 * @param description - The description of the food item
 * @param imageUrl - The public URL of the uploaded image
 * @returns Promise<PostUploadResult> - The result containing post data or error
 */
export async function savePostToDatabase(
  foodName: string,
  description: string,
  imageUrl: string
): Promise<PostUploadResult> {
  try {
    // Get current user (if authenticated)
    const { data: { user } } = await supabase.auth.getUser();

    // Insert into posts table
    const { data, error: insertError } = await supabase
      .from("posts")
      .insert({
        food_name: foodName,
        description: description,
        image_url: imageUrl,
        user_id: user?.id || null,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Database insert error:", insertError);
      return {
        success: false,
        error: insertError.message,
      };
    }

    return {
      success: true,
      data: {
        id: data.id,
        food_name: data.food_name,
        description: data.description,
        image_url: data.image_url,
        created_at: data.created_at,
      },
    };
  } catch (error) {
    console.error("Save post exception:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error during save",
    };
  }
}

/**
 * Complete function to upload an image and save a food post
 * Handles the multipart/form-data requirements from HTML input
 * 
 * This is the main function that:
 * 1. Uploads an image file from HTML input to 'food-images' storage bucket
 * 2. Gets the public URL of the uploaded image
 * 3. Saves the food name, description, and image URL to the 'posts' table
 * 
 * @param file - The image File object from <input type="file">
 * @param foodName - The name/title of the food item
 * @param description - The description of the food item
 * @returns Promise<PostUploadResult> - The result containing post data or error
 * 
 * @example
 * // HTML form with enctype="multipart/form-data"
 * // <form>
 * //   <input type="file" name="foodImage" accept="image/*" />
 * //   <input type="text" name="foodName" />
 * //   <textarea name="description"></textarea>
 * // </form>
 * 
 * // Using the function
 * const handleSubmit = async (event) => {
 *   const formData = new FormData(event.target);
 *   const file = formData.get('foodImage') as File;
 *   const foodName = formData.get('foodName') as string;
 *   const description = formData.get('description') as string;
 * 
 *   const result = await uploadImageAndSavePost(file, foodName, description);
 *   
 *   if (result.success) {
 *     console.log('Post created:', result.data);
 *   } else {
 *     console.error('Error:', result.error);
 *   }
 * };
 */
export async function uploadImageAndSavePost(
  file: File,
  foodName: string,
  description: string
): Promise<PostUploadResult> {
  // Step 1: Upload image to storage
  const uploadResult = await uploadImageToStorage(file, "food-images");

  if (!uploadResult.success || !uploadResult.publicUrl) {
    return {
      success: false,
      error: uploadResult.error || "Failed to upload image",
    };
  }

  // Step 2: Save post to database with the image URL
  const saveResult = await savePostToDatabase(
    foodName,
    description,
    uploadResult.publicUrl
  );

  if (!saveResult.success) {
    return {
      success: false,
      error: saveResult.error || "Failed to save post",
    };
  }

  return saveResult;
}

/**
 * Alternative version that accepts an optional file - if no file is provided,
 * it will save the post without an image
 * 
 * @param file - Optional image File object from <input type="file">
 * @param foodName - The name/title of the food item
 * @param description - The description of the food item
 * @returns Promise<PostUploadResult>
 */
export async function uploadImageAndSavePostOptional(
  file: File | null,
  foodName: string,
  description: string
): Promise<PostUploadResult> {
  let imageUrl = "";

  // If a file is provided, upload it
  if (file) {
    const uploadResult = await uploadImageToStorage(file, "food-images");
    
    if (!uploadResult.success) {
      return {
        success: false,
        error: uploadResult.error || "Failed to upload image",
      };
    }
    
    imageUrl = uploadResult.publicUrl || "";
  }

  // Save post to database (with or without image URL)
  const saveResult = await savePostToDatabase(foodName, description, imageUrl);

  return saveResult;
}

