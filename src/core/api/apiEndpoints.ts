export const ApiEndpoints = {
  login: 'auth/signin',
  register: 'auth/signup',
  forgotPassword: 'auth/forgotPasswords',
  verifyResetCode: 'auth/verifyResetCode',
  resetPassword: 'auth/resetPassword',
  categories: 'categories',
  subcategories: 'subcategories',
  subcategoriesByCategory: (categoryId: string) =>
    `categories/${categoryId}/subcategories`,
  brands: 'brands',
  products: 'products',
  productById: (productId: string) => `products/${productId}`,
  cart: 'cart',
  cartItem: (productId: string) => `cart/${productId}`,
  wishlist: 'wishlist',
  wishlistItem: (productId: string) => `wishlist/${productId}`,
  updateProfile: 'users/updateMe',
} as const;
