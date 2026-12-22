import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { mapErrorToAppError } from '../../../core/api/apiError';
import { CategoryDto, SubcategoryDto } from '../../home/data/dto/homeDto';
import { CategoriesApi } from '../data/categoriesApi';

export interface CategoriesState {
  categories: CategoryDto[];
  selectedCategoryId: string | null;
  subcategoriesByCategoryId: Record<string, SubcategoryDto[]>;
  isLoadingCategories: boolean;
  isLoadingSubcategories: boolean;
  categoriesError: string | null;
  subcategoriesError: string | null;
}

const initialState: CategoriesState = {
  categories: [],
  selectedCategoryId: null,
  subcategoriesByCategoryId: {},
  isLoadingCategories: false,
  isLoadingSubcategories: false,
  categoriesError: null,
  subcategoriesError: null,
};

interface CategoriesBundle {
  categories: CategoryDto[];
  subcategoriesByCategoryId: Record<string, SubcategoryDto[]>;
}

function groupSubcategories(
  items: SubcategoryDto[],
): Record<string, SubcategoryDto[]> {
  const grouped: Record<string, SubcategoryDto[]> = {};
  for (const item of items) {
    if (!item.category) {
      continue;
    }
    if (!grouped[item.category]) {
      grouped[item.category] = [];
    }
    grouped[item.category].push(item);
  }
  return grouped;
}

export const fetchCategories = createAsyncThunk<
  CategoriesBundle,
  void,
  { rejectValue: string }
>('categories/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const [categoriesRes, subcategoriesRes] = await Promise.all([
      CategoriesApi.getCategories(),
      CategoriesApi.getAllSubcategories(),
    ]);
    const categories = Array.isArray(categoriesRes.data)
      ? categoriesRes.data
      : [];
    const subcategories = Array.isArray(subcategoriesRes.data)
      ? subcategoriesRes.data
      : [];
    return {
      categories,
      subcategoriesByCategoryId: groupSubcategories(subcategories),
    };
  } catch (error) {
    return rejectWithValue(mapErrorToAppError(error).message);
  }
});

export const fetchSubcategories = createAsyncThunk<
  { categoryId: string; items: SubcategoryDto[] },
  string,
  { rejectValue: string }
>('categories/fetchSubcategories', async (categoryId, { rejectWithValue }) => {
  try {
    const res = await CategoriesApi.getSubcategories(categoryId);
    return {
      categoryId,
      items: Array.isArray(res.data) ? res.data : [],
    };
  } catch (error) {
    return rejectWithValue(mapErrorToAppError(error).message);
  }
});

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    selectCategory(state, action: PayloadAction<string>) {
      state.selectedCategoryId = action.payload;
      state.subcategoriesError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.isLoadingCategories = true;
        state.categoriesError = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoadingCategories = false;
        state.categories = action.payload.categories;
        state.subcategoriesByCategoryId =
          action.payload.subcategoriesByCategoryId;
        if (!state.selectedCategoryId && action.payload.categories.length > 0) {
          const defaultCategory =
            action.payload.categories.find(
              (cat) =>
                (action.payload.subcategoriesByCategoryId[cat._id]?.length ?? 0) >
                0,
            ) ?? action.payload.categories[0];
          state.selectedCategoryId = defaultCategory._id;
        }
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoadingCategories = false;
        state.categoriesError = action.payload ?? 'Failed to load categories.';
      })
      .addCase(fetchSubcategories.pending, (state) => {
        state.isLoadingSubcategories = true;
        state.subcategoriesError = null;
      })
      .addCase(fetchSubcategories.fulfilled, (state, action) => {
        state.isLoadingSubcategories = false;
        state.subcategoriesByCategoryId[action.payload.categoryId] =
          action.payload.items;
      })
      .addCase(fetchSubcategories.rejected, (state, action) => {
        state.isLoadingSubcategories = false;
        state.subcategoriesError =
          action.payload ?? 'Failed to load subcategories.';
      });
  },
});

export const { selectCategory } = categoriesSlice.actions;
export const categoriesReducer = categoriesSlice.reducer;
