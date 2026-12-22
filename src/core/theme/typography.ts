export const AppFontFamily = {
  light: 'Poppins_300Light',
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;

export const AppTypography = {
  titleLarge: {
    fontFamily: AppFontFamily.semiBold,
    fontSize: 24,
    lineHeight: 32,
  },
  titleMedium: {
    fontFamily: AppFontFamily.semiBold,
    fontSize: 20,
    lineHeight: 28,
  },
  sectionTitle: {
    fontFamily: AppFontFamily.medium,
    fontSize: 18,
    lineHeight: 22,
  },
  promoTitle: {
    fontFamily: AppFontFamily.medium,
    fontSize: 20,
    lineHeight: 24,
  },
  subtitle: {
    fontFamily: AppFontFamily.light,
    fontSize: 16,
    lineHeight: 22,
  },
  label: {
    fontFamily: AppFontFamily.medium,
    fontSize: 18,
    lineHeight: 24,
  },
  input: {
    fontFamily: AppFontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  searchInput: {
    fontFamily: AppFontFamily.light,
    fontSize: 14,
    lineHeight: 18,
  },
  placeholder: {
    fontFamily: AppFontFamily.light,
    fontSize: 16,
    lineHeight: 22,
  },
  body: {
    fontFamily: AppFontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  cardTitle: {
    fontFamily: AppFontFamily.regular,
    fontSize: 14,
    lineHeight: 18,
  },
  cardMeta: {
    fontFamily: AppFontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  oldPrice: {
    fontFamily: AppFontFamily.regular,
    fontSize: 11,
    lineHeight: 18,
  },
  viewAll: {
    fontFamily: AppFontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  bodyLarge: {
    fontFamily: AppFontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
  },
  button: {
    fontFamily: AppFontFamily.semiBold,
    fontSize: 20,
    lineHeight: 26,
  },
  link: {
    fontFamily: AppFontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  linkMedium: {
    fontFamily: AppFontFamily.medium,
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontFamily: AppFontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  toast: {
    fontFamily: AppFontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
  },
} as const;
