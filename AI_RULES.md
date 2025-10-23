# AI Rules & Tech Stack Guidelines

## Tech Stack Overview

- **Framework**: React with TypeScript for type-safe development
- **Styling**: Tailwind CSS for utility-first, responsive design
- **UI Components**: shadcn/ui library for pre-built, accessible components
- **Icons**: lucide-react for consistent, scalable iconography
- **Routing**: React Router for client-side navigation
- **State Management**: React hooks (useState, useContext) for local state
- **Build Tool**: Vite for fast development and optimized production builds
- **Package Manager**: npm for dependency management
- **Code Quality**: TypeScript for type safety and better developer experience

## Library Usage Rules

### Core Libraries (Always Use)

1. **shadcn/ui Components**
   - Use for all UI components (buttons, forms, modals, etc.)
   - Never edit shadcn/ui component files directly
   - Create wrapper components if customization is needed
   - Import from `@/components/ui/` path

2. **Tailwind CSS**
   - Use for all styling and layout
   - Follow mobile-first responsive design
   - Use semantic color tokens from shadcn/ui
   - Avoid custom CSS unless absolutely necessary

3. **lucide-react Icons**
   - Use for all icon needs
   - Import specific icons to optimize bundle size
   - Use consistent icon sizing throughout the app

### Component Architecture

4. **File Organization**
   - Pages go in `src/pages/`
   - Components go in `src/components/`
   - Utilities go in `src/utils/`
   - Types go in `src/types/`
   - Keep files under 100 lines
   - One component per file

5. **TypeScript Rules**
   - Use TypeScript for all new code
   - Define proper interfaces for props and state
   - Use strict mode configuration
   - Avoid `any` type whenever possible

### Development Practices

6. **Responsive Design**
   - All components must be mobile-responsive
   - Use Tailwind's breakpoint prefixes (sm:, md:, lg:, xl:)
   - Test on multiple screen sizes

7. **Performance**
   - Use React.memo for expensive components
   - Implement proper loading states
   - Lazy load routes when appropriate
   - Optimize images and assets

8. **Accessibility**
   - Follow WCAG guidelines
   - Use semantic HTML elements
   - Ensure proper keyboard navigation
   - Include ARIA labels where needed

### Code Quality

9. **Imports**
   - Use absolute imports with `@/` alias
   - Group imports: external libraries, internal modules, relative imports
   - Remove unused imports

10. **Error Handling**
    - Use toast notifications for user feedback
    - Implement proper error boundaries
    - Validate user inputs
    - Provide fallback UI for loading states

### File Naming Conventions

- Components: `PascalCase.tsx`
- Utilities: `camelCase.ts`
- Pages: `PascalCase.tsx`
- Types: `camelCase.ts` or `PascalCase.ts` for interfaces

Remember: Keep it simple, elegant, and maintainable. When in doubt, follow the existing patterns in the codebase.