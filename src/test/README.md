# Unit Tests

This directory contains unit tests for the KEPEZ Limo application.

## Test Stack

- **Vitest**: Fast unit test framework
- **@testing-library/react**: React component testing utilities
- **@testing-library/user-event**: User interaction simulation
- **@testing-library/jest-dom**: Custom matchers for DOM assertions
- **jsdom**: DOM implementation for Node.js

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## Test Structure

```
src/
├── app/
│   ├── components/
│   │   └── __tests__/          # Component tests
│   └── services/
│       └── __tests__/          # Service tests
├── config/
│   └── __tests__/              # Configuration tests
└── test/
    ├── setup.ts                # Test setup and global mocks
    └── README.md               # This file
```

## Writing Tests

### Component Tests

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MyComponent } from '../MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### Service Tests

```typescript
import { describe, it, expect, vi } from 'vitest';
import * as myService from '../myService';

describe('myService', () => {
  it('performs an action', async () => {
    const result = await myService.doSomething();
    expect(result).toBeDefined();
  });
});
```

## Test Coverage

Current test coverage includes:

- ✅ UI Components (Button, Contact, Fleet)
- ✅ Services (authService)
- ✅ Configuration (company config)

## Mocking

### Global Mocks

The `setup.ts` file provides global mocks for:

- `window.matchMedia`
- `IntersectionObserver`
- Environment variables

### Component Mocks

Example of mocking a component:

```typescript
vi.mock('../MyComponent', () => ({
  MyComponent: () => <div>Mocked Component</div>,
}));
```

### API Mocks

Example of mocking fetch:

```typescript
global.fetch = vi.fn();

(global.fetch as any).mockResolvedValueOnce({
  ok: true,
  json: async () => ({ data: 'test' }),
});
```

## Best Practices

1. **Test user behavior, not implementation**: Focus on what the user sees and does
2. **Use semantic queries**: Prefer `getByRole` and `getByLabelText` over `getByTestId`
3. **Clean up after tests**: The setup file automatically calls `cleanup()` after each test
4. **Mock external dependencies**: Mock API calls, third-party libraries, and complex components
5. **Test edge cases**: Include tests for error states, loading states, and boundary conditions
6. **Keep tests isolated**: Each test should be independent and not rely on others

## Debugging Tests

```bash
# Run a specific test file
npm test -- Button.test.tsx

# Run tests matching a pattern
npm test -- --grep "contact"

# Run tests in debug mode
npm test -- --inspect-brk
```

## CI/CD Integration

Tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions
- name: Run tests
  run: npm test -- --run

- name: Generate coverage
  run: npm run test:coverage
```

## Additional Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
