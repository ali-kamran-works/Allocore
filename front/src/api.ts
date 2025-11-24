import axios from "axios";

const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json"
  }
});

export interface Picture {
  id: number;
  name: string;
  mimetype: string;
  path: string;
  createdAt: string;
  updatedAt: string;
}


export interface Drink {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  reviewCount: number | null;
  reviewAverageRating: number | null;
  Pictures?: Picture[];
}

export interface Review {
  id: number;
  user_name: string;
  description: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
}

export interface DrinkQueryParams {
  offset: number;
  length: number;
  name?: string;
  description?: string;
  sort?: string;
  desc?: boolean;
  minRating?: number;
  maxRating?: number;
}

export async function fetchDrinks(
  params: DrinkQueryParams
): Promise<Paginated<Drink>> {
  const response = await apiClient.get("/drinks", {
    params: {
      offset: params.offset,
      length: params.length,
      name: params.name || undefined,
      description: params.description || undefined,
      sort: params.sort || undefined,
      desc: params.desc ? "true" : undefined,
      minRating:
        typeof params.minRating === "number" ? params.minRating : undefined,
      maxRating:
        typeof params.maxRating === "number" ? params.maxRating : undefined
    }
  });

  return response.data as Paginated<Drink>;
}

export async function fetchDrinkById(drinkId: number): Promise<Drink> {
  const response = await apiClient.get(`/drinks/${drinkId}`);
  return response.data as Drink;
}

export async function createDrink(payload: {
  name: string;
  description: string;
}): Promise<Drink> {
  const response = await apiClient.post("/drinks", payload);
  return response.data as Drink;
}

export async function updateDrink(
  drinkId: number,
  payload: { name: string; description: string }
): Promise<Drink> {
  const response = await apiClient.put(`/drinks/${drinkId}`, payload);
  return response.data as Drink;
}

export async function deleteDrink(drinkId: number): Promise<void> {
  await apiClient.delete(`/drinks/${drinkId}`);
}

export async function fetchReviews(
  drinkId: number,
  offset: number,
  length: number
): Promise<Paginated<Review>> {
  const response = await apiClient.get(`/drinks/${drinkId}/reviews`, {
    params: {
      offset,
      length
    }
  });

  return response.data as Paginated<Review>;
}

export async function createReview(
  drinkId: number,
  payload: { user_name: string; description: string; rating: number }
): Promise<Review> {
  const response = await apiClient.post(`/drinks/${drinkId}/reviews`, payload);
  return response.data as Review;
}

export async function deleteReview(
  drinkId: number,
  reviewId: number
): Promise<void> {
  await apiClient.delete(`/drinks/${drinkId}/reviews/${reviewId}`);
}

export async function fetchPictures(drinkId: number): Promise<Picture[]> {
  const response = await apiClient.get(`/drinks/${drinkId}/pictures`);
  return response.data as Picture[];
}

export async function uploadPicture(
  drinkId: number,
  file: File
): Promise<Picture> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post(
    `/drinks/${drinkId}/pictures`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );

  return response.data as Picture;
}

export async function deletePicture(
  drinkId: number,
  pictureId: number
): Promise<void> {
  await apiClient.delete(`/drinks/${drinkId}/pictures/${pictureId}`);
}

/**
 * Helper to build an absolute image URL from Picture.path.
 * Backend serves /files/* from Express static public folder.
 */
export function buildPictureUrl(picture: Picture): string {
  return `http://localhost:4000/${picture.path}`;
}
