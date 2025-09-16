# Contributing to Loadout Dashboard

Thank you for your interest in contributing to the Loadout Dashboard! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager
- Git
- Basic knowledge of React, TypeScript, and Tailwind CSS

### Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/your-username/loadout-dashboard.git
   cd loadout-dashboard
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Run Tests**
   ```bash
   npm run test
   ```

## 📋 Development Guidelines

### Code Style

We follow strict code style guidelines to maintain consistency:

#### TypeScript Guidelines
- Use TypeScript for all new code
- Define proper interfaces for all data structures
- Use strict type checking (avoid `any` types)
- Prefer `interface` over `type` for object definitions
- Use proper generic types for reusable components

```typescript
// ✅ Good
interface LoadoutCardProps {
  loadout: Loadout;
  onEdit: (id: string) => void;
  className?: string;
}

// ❌ Avoid
const LoadoutCard = (props: any) => {
  // ...
};
```

#### React Guidelines
- Use functional components with hooks
- Implement proper error boundaries
- Use custom hooks for stateful logic
- Follow the single responsibility principle
- Implement proper prop validation

```typescript
// ✅ Good
export const LoadoutCard: React.FC<LoadoutCardProps> = ({ 
  loadout, 
  onEdit, 
  className 
}) => {
  const { data, loading, error } = useLoadoutData(loadout.id);
  
  if (error) return <ErrorDisplay error={error} />;
  if (loading) return <SkeletonLoader />;
  
  return (
    <Card className={cn("loadout-card", className)}>
      {/* Component content */}
    </Card>
  );
};
```

#### CSS and Styling Guidelines
- Use Tailwind CSS classes for styling
- Create custom CSS only when necessary
- Follow mobile-first responsive design
- Use CSS custom properties for theme values
- Implement smooth transitions for interactive elements

```typescript
// ✅ Good - Using Tailwind classes
<div className="flex items-center justify-between p-4 bg-card rounded-lg shadow-sm hover:shadow-md transition-shadow">

// ✅ Good - Custom CSS for complex animations
<div className="animate-slide-up">
```

### Component Architecture

#### Component Structure
```typescript
// Component file structure
import React from 'react';
import { cn } from '@/lib/utils';

// Types and interfaces
interface ComponentProps {
  // Props definition
}

// Main component
export const Component: React.FC<ComponentProps> = ({ 
  prop1, 
  prop2 
}) => {
  // Hooks
  // Event handlers
  // Render logic
  
  return (
    <div>
      {/* JSX */}
    </div>
  );
};

// Default export (if needed)
export default Component;
```

#### Custom Hooks
```typescript
// Hook structure
import { useState, useEffect } from 'react';

interface UseDataHookReturn {
  data: DataType[];
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

export const useDataHook = (params: HookParams): UseDataHookReturn => {
  // Hook implementation
  
  return {
    data,
    loading,
    error,
    refetch
  };
};
```

### Testing Guidelines

#### Test Structure
```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Component } from '../Component';

describe('Component', () => {
  // Test setup
  const defaultProps = {
    // Default props
  };

  const renderComponent = (props = {}) => {
    return render(<Component {...defaultProps} {...props} />);
  };

  describe('Rendering', () => {
    it('renders correctly with default props', () => {
      renderComponent();
      expect(screen.getByRole('button')).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('handles click events', async () => {
      const onClickMock = jest.fn();
      renderComponent({ onClick: onClickMock });
      
      fireEvent.click(screen.getByRole('button'));
      
      await waitFor(() => {
        expect(onClickMock).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('Error States', () => {
    it('displays error message when error occurs', () => {
      renderComponent({ error: 'Test error' });
      expect(screen.getByText('Test error')).toBeInTheDocument();
    });
  });
});
```

#### Testing Best Practices
- Write tests for all new components and hooks
- Test user interactions, not implementation details
- Use descriptive test names
- Group related tests with `describe` blocks
- Mock external dependencies
- Test error states and edge cases
- Maintain high test coverage (>80%)

### Git Workflow

#### Branch Naming
- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test improvements

#### Commit Messages
Follow conventional commit format:

```bash
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Examples:
```bash
feat(dashboard): add custom KPI builder component
fix(api): resolve loadout data fetching issue
docs(readme): update installation instructions
test(hooks): add tests for useLoadoutData hook
```

## 🔄 Pull Request Process

### Before Submitting

1. **Run Tests**
   ```bash
   npm run test
   npm run lint
   ```

2. **Check Build**
   ```bash
   npm run build
   ```

3. **Update Documentation**
   - Update README if needed
   - Add JSDoc comments for new functions
   - Update type definitions

### Pull Request Template

```markdown
## Description
Brief description of the changes made.

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## How Has This Been Tested?
- [ ] Unit tests
- [ ] Integration tests
- [ ] Manual testing

## Screenshots (if applicable)
Add screenshots to help explain your changes.

## Checklist
- [ ] My code follows the style guidelines of this project
- [ ] I have performed a self-review of my own code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally with my changes
```

### Review Process

1. **Automated Checks**: All CI checks must pass
2. **Code Review**: At least one approval required
3. **Testing**: Verify functionality works as expected
4. **Documentation**: Ensure documentation is updated

## 🐛 Issue Reporting

### Bug Reports

Use the bug report template:

```markdown
**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
A clear and concise description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.

**Environment:**
- OS: [e.g. macOS, Windows, Linux]
- Browser: [e.g. Chrome, Firefox, Safari]
- Version: [e.g. 22]
- Node.js version: [e.g. 18.17.0]

**Additional context**
Add any other context about the problem here.
```

### Feature Requests

Use the feature request template:

```markdown
**Is your feature request related to a problem? Please describe.**
A clear and concise description of what the problem is.

**Describe the solution you'd like**
A clear and concise description of what you want to happen.

**Describe alternatives you've considered**
A clear and concise description of any alternative solutions or features you've considered.

**Additional context**
Add any other context or screenshots about the feature request here.
```

## 📚 Development Resources

### Useful Links
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [Recharts Documentation](https://recharts.org/)
- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

### Project-Specific Patterns

#### Adding New Dashboard Components
1. Create component in `src/components/dashboard/`
2. Add corresponding test file
3. Export from `index.ts`
4. Add to main dashboard page
5. Update documentation

#### Creating Custom Hooks
1. Create hook in `src/hooks/`
2. Add comprehensive tests
3. Document hook parameters and return values
4. Export from appropriate index file

#### Adding New API Endpoints
1. Define types in `src/lib/types/`
2. Add API function in `src/lib/api/`
3. Create corresponding hook in `src/hooks/`
4. Add tests for all layers
5. Update mock data if needed

## 🎯 Areas for Contribution

We welcome contributions in these areas:

### High Priority
- Performance optimizations
- Accessibility improvements
- Mobile responsiveness enhancements
- Test coverage improvements
- Documentation updates

### Medium Priority
- New chart types and visualizations
- Additional KPI calculation methods
- Enhanced error handling
- Internationalization support
- Dark mode improvements

### Low Priority
- Code refactoring
- Developer experience improvements
- Build process optimizations
- Additional demo pages

## 🤝 Community Guidelines

### Code of Conduct
- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Follow project guidelines
- Report inappropriate behavior

### Communication
- Use clear, descriptive language
- Provide context for your contributions
- Ask questions when unsure
- Share knowledge and best practices
- Be patient with new contributors

## 📞 Getting Help

If you need help or have questions:

1. **Check Documentation**: Review README and existing docs
2. **Search Issues**: Look for similar problems or questions
3. **Create Issue**: Open a new issue with detailed information
4. **Join Discussions**: Participate in project discussions
5. **Contact Maintainers**: Reach out to project maintainers

Thank you for contributing to the Loadout Dashboard! 🚀