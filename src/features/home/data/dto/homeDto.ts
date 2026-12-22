export interface CategoryDto {
  _id: string;
  name: string;
  slug?: string;
  image: string;
}

export interface SubcategoryDto {
  _id: string;
  name: string;
  slug?: string;
  category: string;
}

export interface ProductDto {
  _id: string;
  title: string;
  description?: string;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images?: string[];
  ratingsAverage?: number;
  ratingsQuantity?: number;
  sold?: number;
  category?: {
    _id: string;
    name: string;
  };
  brand?: {
    _id: string;
    name: string;
  };
}

export interface ListResponseDto<T> {
  results?: number;
  data: T[];
}

export interface ItemResponseDto<T> {
  data: T;
}
