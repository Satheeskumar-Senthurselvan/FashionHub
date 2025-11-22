# Design System Documentation

## Overview
This document outlines the standardized design system for the entire website (both client-side and admin-side) to ensure consistent user experience, visual design, and code structure.

## Color Theme

### Primary Gradient
- **Standard Gradient**: `bg-gradient-to-r from-primary-600 to-purple-600`
- **Hover State**: `hover:from-primary-700 hover:to-purple-700`
- **Usage**: Primary buttons, active states, highlights

### Hero Section Gradient
- **Standard**: `bg-gradient-to-br from-primary-600 via-primary-700 to-purple-600`
- **Usage**: All hero sections across client and admin pages

### Background Colors
- **Light Mode**: `bg-white` or `bg-gray-50`
- **Dark Mode**: `bg-gray-900` or `bg-gray-800`
- **Cards**: `bg-white dark:bg-gray-800`

## Typography

### Headings
- **Page Title**: `text-4xl font-bold text-gray-900 dark:text-white`
- **Section Title**: `text-2xl font-bold text-gray-900 dark:text-white`
- **Subtitle**: `text-gray-600 dark:text-gray-400`

### Body Text
- **Default**: `text-gray-900 dark:text-white`
- **Secondary**: `text-gray-600 dark:text-gray-400`
- **Muted**: `text-gray-500 dark:text-gray-500`

## Button Styles

### Primary Buttons
```tsx
className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
```

### Secondary Buttons
```tsx
className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
```

### Small Buttons
```tsx
className="px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all"
```

## Card/Container Styles

### Standard Card
```tsx
className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8"
```

### Icon Header
```tsx
<div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
  <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
</div>
```

## Hero Sections

### Standard Hero Structure
```tsx
<section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-purple-600 text-white">
  <div className="absolute inset-0 bg-black/20" />
  <div className="absolute inset-0">
    <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob" />
    <div className="absolute top-40 right-10 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000" />
  </div>
  <div className="relative container mx-auto px-4 py-12 md:py-16">
    {/* Content */}
  </div>
</section>
```

## Form Inputs

### Standard Input
```tsx
className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all"
```

## Spacing & Layout

### Page Container
- **Client-side**: Use `container mx-auto px-4` within sections
- **Admin-side**: Layout already has padding, use `space-y-8` for main containers

### Section Spacing
- **Standard**: `py-12` or `py-20`
- **Hero Overlap**: `-mt-8` for sections following hero

## Animations

### Framer Motion
- **Standard Entry**: `initial={{ opacity: 0, y: 20 }}` → `animate={{ opacity: 1, y: 0 }}`
- **Duration**: `transition={{ duration: 0.6 }}`
- **Stagger**: `transition={{ delay: index * 0.1 }}`

## Icon Standards

### Icon Container
- **Size**: `w-12 h-12` for page headers, `w-10 h-10` for sections
- **Background**: `bg-primary-100 dark:bg-primary-900/30`
- **Rounded**: `rounded-xl`
- **Icon Size**: `w-6 h-6` or `w-5 h-5`

## Page Structure

### Client-Side Pages
1. Hero Section (with gradient background)
2. Content Section (with `-mt-8` for overlap)
3. Consistent spacing and typography

### Admin-Side Pages
1. Icon Header with title
2. Main content area
3. Consistent card styling

## Component Patterns

### Loading States
- Use `SkeletonLoader` components instead of "Loading..." text
- `ProductGridSkeleton`, `TableSkeleton`, `StatsSkeleton`, `PageSkeleton`

### Empty States
- Icon in gradient circle
- Clear messaging
- Action button with gradient

## Responsive Design

### Breakpoints
- Mobile: Default styles
- Tablet: `md:` prefix
- Desktop: `lg:` prefix

### Grid Layouts
- **Products**: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`
- **Cards**: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`

## Dark Mode

All components support dark mode with:
- `dark:` prefix for dark mode styles
- Consistent color mappings
- Proper contrast ratios

## Best Practices

1. **Always use gradient buttons** for primary actions
2. **Use icon headers** for page titles
3. **Consistent spacing** with `space-y-8` or `gap-6`
4. **Rounded corners** with `rounded-xl` or `rounded-2xl`
5. **Shadows** with `shadow-lg` or `shadow-2xl`
6. **Animations** with Framer Motion for smooth transitions
7. **Loading states** with skeleton loaders
8. **Error states** with hero sections matching design system

## File Structure

### Client-Side
- Pages: `apps/web/app/[page]/page.tsx`
- Components: `apps/web/components/[category]/[Component].tsx`
- Styles: `apps/web/app/globals.css`

### Admin-Side
- Pages: `apps/admin/app/[page]/page.tsx`
- Components: `apps/admin/components/[Component].tsx`
- Styles: `apps/admin/app/globals.css`

## Maintenance

When adding new pages or components:
1. Follow the hero section pattern for client-side pages
2. Use icon headers for admin pages
3. Apply gradient buttons for primary actions
4. Use consistent card styling
5. Ensure dark mode support
6. Add proper loading states
7. Follow spacing guidelines

