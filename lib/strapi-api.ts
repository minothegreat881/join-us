// Force different URLs for server vs client to avoid env variable pollution
const STRAPI_BASE_URL = process.env.NEXT_PUBLIC_STRAPI_URL || (typeof window === 'undefined' 
  ? 'https://societas-backend.onrender.com'
  : 'https://societas-backend.onrender.com');

// Events API Types
export type StrapiEvent = {
  id: number;
  documentId: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  locationName: string;
  locationAddress: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  category: 'reenactment' | 'training' | 'exhibition' | 'workshop' | 'meeting';
  recurring: boolean;
  featured: boolean;
  sortOrder: number;
  image?: {
    id: number;
    url: string;
    alternativeText?: string;
    width: number;
    height: number;
  };
  photo?: {
    id: number;
    url: string;
    alternativeText?: string;
    width: number;
    height: number;
  };
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
};

export type EventData = {
  id: number;
  documentId?: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: {
    name: string;
    address: string;
    coordinates: [number, number]; // [latitude, longitude]
  };
  category: 'reenactment' | 'training' | 'exhibition' | 'workshop' | 'meeting';
  recurring?: boolean;
  featured?: boolean;
  image?: string; // URL string for the image
};

export type StrapiGalleryPhoto = {
  id: number;
  documentId: string;
  title: string;
  alt: string;
  description?: string;
  location?: string;
  activity?: string;
  category: string;
  featured: boolean;
  sortOrder: number;
  originalWidth?: number;
  originalHeight?: number;
  aspectRatio?: string;
  exifData?: any;
  photographDate?: string;
  photographer?: string;
  photo: {
    id: number;
    url: string;
    alternativeText?: string;
    width: number;
    height: number;
  };
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
};

export type GalleryImage = {
  id: number;
  src: string;
  alt: string;
  location: string;
  activity: string;
  category: string;
  featured?: boolean;
  width?: number;
  height?: number;
};

export async function fetchGalleryPhotos(): Promise<GalleryImage[]> {
  try {
    const response = await fetch(
      `${STRAPI_BASE_URL}/api/gallery-photos?populate=photo&sort=sortOrder:asc,createdAt:desc`,
      {
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    return data.data.map((item: StrapiGalleryPhoto): GalleryImage => ({
      id: item.id,
      src: item.photo?.url ? (
        item.photo.url.startsWith('http') ? 
          // Force high quality for Cloudinary URLs
          item.photo.url.replace('/upload/', '/upload/q_100,f_auto,dpr_auto,c_limit,w_1200/')
          : `${STRAPI_BASE_URL}${item.photo.url}`
      ) : '/placeholder.svg',
      alt: item.alt || item.title,
      location: item.location || '',
      activity: item.activity || item.description || '',
      category: item.category,
      featured: item.featured,
      width: item.photo?.width || item.originalWidth,
      height: item.photo?.height || item.originalHeight,
    })).filter(item => item.src !== '/placeholder.svg'); // Remove items without photos
  } catch (error) {
    console.error('Error fetching gallery photos:', error);
    // Production fallback data
    return [
      {
        id: 1,
        src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/roman-training-sample.jpg',
        alt: 'Roman Military Training',
        location: 'Bratislava',
        activity: 'Formation Training',
        category: 'Training',
        featured: true,
        width: 800,
        height: 600,
      },
      {
        id: 2,
        src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/roman-equipment-sample.jpg',
        alt: 'Roman Equipment Display',
        location: 'Trnava', 
        activity: 'Equipment Showcase',
        category: 'Equipment',
        featured: false,
        width: 800,
        height: 600,
      },
      {
        id: 3,
        src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/roman-reenactment-sample.jpg',
        alt: 'Historical Reenactment',
        location: 'Košice',
        activity: 'Battle Recreation', 
        category: 'Reenactments',
        featured: true,
        width: 800,
        height: 600,
      }
    ];
  }
}

export async function fetchGalleryCategories(): Promise<string[]> {
  try {
    const photos = await fetchGalleryPhotos();
    if (photos.length === 0) {
      return ['All', 'Equipment', 'Training', 'Military', 'Reenactments', 'Festivals', 'Culture', 'Camps'];
    }
    const categories = [...new Set(photos.map(photo => photo.category))];
    return ['All', ...categories.sort()];
  } catch (error) {
    console.error('Error fetching gallery categories:', error);
    return ['All', 'Equipment', 'Training', 'Military', 'Reenactments', 'Festivals', 'Culture', 'Camps'];
  }
}

export async function uploadGalleryPhoto(photoData: {
  file: File;
  title: string;
  alt: string;
  description?: string;
  location?: string;
  activity?: string;
  category: string;
  featured: boolean;
}): Promise<StrapiGalleryPhoto | null> {
  try {
    // Step 1: Upload the file using RAW UPLOAD (prevents auto-rotation)
    const fileFormData = new FormData();
    fileFormData.append('files', photoData.file);

    console.log('🔥 RAW UPLOAD: Using raw-upload endpoint to prevent rotation...');
    const fileResponse = await fetch(`${STRAPI_BASE_URL}/api/raw-upload`, {
      method: 'POST',
      body: fileFormData,
    });

    if (!fileResponse.ok) {
      throw new Error(`File upload failed! status: ${fileResponse.status}`);
    }

    const uploadedFiles = await fileResponse.json();
    console.log('File uploaded:', uploadedFiles);
    
    if (!uploadedFiles || uploadedFiles.length === 0) {
      throw new Error('No files were uploaded');
    }

    const uploadedFile = uploadedFiles[0];

    // Step 2: Create gallery photo entry with the uploaded file ID
    const galleryData = {
      data: {
        title: photoData.title,
        alt: photoData.alt,
        description: photoData.description,
        location: photoData.location,
        activity: photoData.activity,
        category: photoData.category,
        featured: photoData.featured,
        sortOrder: 0,
        photo: uploadedFile.id, // Link to the uploaded file
      }
    };

    console.log('Creating gallery photo entry:', galleryData);
    const galleryResponse = await fetch(`${STRAPI_BASE_URL}/api/gallery-photos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(galleryData),
    });

    if (!galleryResponse.ok) {
      throw new Error(`Gallery photo creation failed! status: ${galleryResponse.status}`);
    }

    const galleryResult = await galleryResponse.json();
    console.log('Gallery photo created:', galleryResult);
    return galleryResult.data;
  } catch (error) {
    console.error('Error uploading gallery photo:', error);
    return null;
  }
}

export async function uploadEventPhoto(photoData: {
  file: File;
  title: string;
  description?: string;
}): Promise<any | null> {
  try {
    // Step 1: Upload the file using RAW UPLOAD (prevents auto-rotation)
    const fileFormData = new FormData();
    fileFormData.append('files', photoData.file);

    console.log('🔥 RAW UPLOAD: Using raw-upload endpoint to prevent rotation...');
    const fileResponse = await fetch(`${STRAPI_BASE_URL}/api/raw-upload`, {
      method: 'POST',
      body: fileFormData,
    });

    if (!fileResponse.ok) {
      throw new Error(`File upload failed! status: ${fileResponse.status}`);
    }

    const uploadedFiles = await fileResponse.json();
    console.log('Event image uploaded:', uploadedFiles);
    
    if (!uploadedFiles || uploadedFiles.length === 0) {
      throw new Error('No files were uploaded');
    }

    return uploadedFiles[0];
  } catch (error) {
    console.error('Error uploading event photo:', error);
    return null;
  }
}

export async function deleteGalleryPhoto(photoId: number): Promise<boolean> {
  try {
    console.log('🗑️ Deleting gallery photo:', photoId);
    const response = await fetch(`${STRAPI_BASE_URL}/api/gallery-photos/${photoId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Delete failed! status: ${response.status}`);
    }

    console.log('✅ Gallery photo deleted successfully');
    return true;
  } catch (error) {
    console.error('❌ Error deleting gallery photo:', error);
    return false;
  }
}

export async function updateGalleryPhoto(photoId: number, updateData: Partial<{
  title: string;
  alt: string;
  description?: string;
  location?: string;
  activity?: string;
  category: string;
  featured: boolean;
}>): Promise<StrapiGalleryPhoto | null> {
  try {
    console.log('📝 Updating gallery photo:', photoId, updateData);
    const response = await fetch(`${STRAPI_BASE_URL}/api/gallery-photos/${photoId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data: updateData }),
    });

    if (!response.ok) {
      throw new Error(`Update failed! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Gallery photo updated successfully');
    return result.data;
  } catch (error) {
    console.error('❌ Error updating gallery photo:', error);
    return null;
  }
}

// Events API Functions
export async function fetchEvents(): Promise<EventData[]> {
  try {
    const response = await fetch(
      `${STRAPI_BASE_URL}/api/events?populate=*`,
      {
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    return data.data.map((item: StrapiEvent): EventData => ({
      id: item.id,
      documentId: item.documentId,
      title: item.title || 'Untitled Event',
      description: item.description || 'No description available',
      startDate: item.startDate || new Date().toISOString(),
      endDate: item.endDate || new Date().toISOString(),
      location: {
        name: item.locationName || 'Unknown Location',
        address: item.locationAddress || '',
        coordinates: item.coordinates ? [item.coordinates.latitude, item.coordinates.longitude] : [48.669, 19.699], // Default Slovakia coordinates
      },
      category: item.category || 'reenactment',
      recurring: item.recurring || false,
      featured: item.featured || false,
      image: item.photo?.url ? (
        item.photo.url.startsWith('http') ? 
          // Force high quality for Cloudinary URLs
          item.photo.url.replace('/upload/', '/upload/q_100,f_auto,dpr_auto,c_limit,w_1200/')
          : `${STRAPI_BASE_URL}${item.photo.url}`
      ) : '/images/gallery/roman-festival.png',
    }));
  } catch (error) {
    console.error('Error fetching events:', error);
    // Return mock events as fallback to prevent app crashes
    return [
      {
        id: 1,
        title: "Roman Festival in Bratislava",
        description: "Experience authentic Roman culture with gladiator fights, traditional food, and historical demonstrations.",
        startDate: "2024-04-15T10:00:00Z",
        endDate: "2024-04-15T18:00:00Z",
        location: {
          name: "Bratislava Castle",
          address: "Bratislava, Slovakia",
          coordinates: [48.1426, 17.1017]
        },
        category: "reenactment",
        recurring: false,
        featured: true,
        image: "/images/gallery/roman-festival.png"
      },
      {
        id: 2,
        title: "Legion Training Camp",
        description: "Military training session focusing on Roman battle tactics and formations.",
        startDate: "2024-04-20T09:00:00Z",
        endDate: "2024-04-20T16:00:00Z",
        location: {
          name: "Devín Castle",
          address: "Devín, Slovakia",
          coordinates: [48.1756, 16.9819]
        },
        category: "training",
        recurring: false,
        featured: false,
        image: "/images/gallery/colosseum-rome.jpeg"
      }
    ];
  }
}

export async function createEvent(eventData: {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  locationName: string;
  locationAddress: string;
  coordinates?: { latitude: number; longitude: number };
  category: string;
  recurring: boolean;
  featured: boolean;
  file?: File;
}): Promise<StrapiEvent | null> {
  try {
    let uploadedFile = null;
    
    // Step 1: Upload the file if provided (same as gallery)
    if (eventData.file) {
      const fileFormData = new FormData();
      fileFormData.append('files', eventData.file);

      console.log('🔥 EVENT RAW UPLOAD: File size =', eventData.file.size, 'name =', eventData.file.name);
      const fileResponse = await fetch(`${STRAPI_BASE_URL}/api/raw-upload`, {
        method: 'POST',
        body: fileFormData,
      });

      if (!fileResponse.ok) {
        throw new Error(`File upload failed! status: ${fileResponse.status}`);
      }

      const uploadedFiles = await fileResponse.json();
      console.log('🎯 EVENT photo uploaded SUCCESS:', uploadedFiles?.length, 'files, first ID =', uploadedFiles?.[0]?.id);
      
      if (uploadedFiles && uploadedFiles.length > 0) {
        uploadedFile = uploadedFiles[0];
      }
    }

    // Step 2: Create event entry with the uploaded file ID
    const payload = {
      data: {
        title: eventData.title,
        description: eventData.description,
        startDate: eventData.startDate,
        endDate: eventData.endDate,
        locationName: eventData.locationName,
        locationAddress: eventData.locationAddress,
        coordinates: eventData.coordinates,
        category: eventData.category,
        recurring: eventData.recurring,
        featured: eventData.featured,
        photo: uploadedFile?.id, // Link to uploaded photo
      }
    };

    console.log('📅 Creating new event:', payload);
    const response = await fetch(`${STRAPI_BASE_URL}/api/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Event creation failed! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Event created successfully');
    return result.data;
  } catch (error) {
    console.error('❌ Error creating event:', error);
    return null;
  }
}

export async function updateEvent(eventId: number | string, updateData: Partial<{
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  locationName: string;
  locationAddress: string;
  coordinates?: { latitude: number; longitude: number };
  category: string;
  recurring: boolean;
  featured: boolean;
  file?: File;
}>): Promise<StrapiEvent | null> {
  try {
    let uploadedFile = null;
    
    // Step 1: Upload new file if provided (same as gallery)
    if (updateData.file) {
      const fileFormData = new FormData();
      fileFormData.append('files', updateData.file);

      console.log('🔥 RAW UPLOAD: Using raw-upload endpoint for update...');
      const fileResponse = await fetch(`${STRAPI_BASE_URL}/api/raw-upload`, {
        method: 'POST',
        body: fileFormData,
      });

      if (!fileResponse.ok) {
        throw new Error(`File upload failed! status: ${fileResponse.status}`);
      }

      const uploadedFiles = await fileResponse.json();
      console.log('Updated event photo uploaded:', uploadedFiles);
      
      if (uploadedFiles && uploadedFiles.length > 0) {
        uploadedFile = uploadedFiles[0];
      }
    }

    // Step 2: Update event entry
    const payload = {
      ...updateData,
      photo: uploadedFile?.id, // Link to new uploaded photo if provided
    };
    delete payload.file; // Remove file as it's now converted to photo

    console.log('📝 Updating event:', eventId, payload);
    const response = await fetch(`${STRAPI_BASE_URL}/api/events/${eventId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data: payload }),
    });

    if (!response.ok) {
      throw new Error(`Update failed! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Event updated successfully');
    return result.data;
  } catch (error) {
    console.error('❌ Error updating event:', error);
    return null;
  }
}

export async function deleteEvent(eventId: number | string): Promise<boolean> {
  try {
    console.log('🗑️ Deleting event:', eventId);
    const response = await fetch(`${STRAPI_BASE_URL}/api/events/${eventId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Delete failed! status: ${response.status}`);
    }

    console.log('✅ Event deleted successfully');
    return true;
  } catch (error) {
    console.error('❌ Error deleting event:', error);
    return false;
  }
}