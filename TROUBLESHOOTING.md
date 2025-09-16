# Troubleshooting Guide

This guide helps resolve common issues encountered while developing, building, or deploying the Loadout Dashboard.

## 📋 Table of Contents

- [Development Issues](#development-issues)
- [Build Issues](#build-issues)
- [Runtime Issues](#runtime-issues)
- [Testing Issues](#testing-issues)
- [Performance Issues](#performance-issues)
- [Deployment Issues](#deployment-issues)
- [Browser Compatibility](#browser-compatibility)
- [Environment Issues](#environment-issues)
- [Common Error Messages](#common-error-messages)
- [Debug Tools](#debug-tools)

## 🛠️ Development Issues

### Development Server Won't Start

#### Issue: Port Already in Use
```bash
Error: listen EADDRINUSE: address already in use :::3600
```

**Solutions:**
```bash
# Find process using the port
lsof -ti:3600

# Kill the process
kill -9 $(lsof -ti:3600)

# Or use a different port
npm run dev -- --port 3601

# Or set port in environment
PORT=3601 npm run dev
```

#### Issue: Node.js Version Incompatibility
```bash
Error: The engine "node" is incompatible with this module
```

**Solutions:**
```bash
# Check current Node.js version
node --version

# Install correct version (18+)
nvm install 18
nvm use 18

# Or update package.json engines
{
  "engines": {
    "node": ">=18.0.0"
  }
}
```

#### Issue: Module Resolution Errors
```bash
Error: Cannot resolve module '@/components/ui/button'
```

**Solutions:**
```bash
# Check tsconfig.json paths configuration
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}

# Check vite.config.ts alias configuration
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});

# Restart development server
npm run dev
```

### Hot Reload Not Working

#### Issue: Changes Not Reflecting
**Solutions:**
```bash
# Clear Vite cache
rm -rf node_modules/.vite

# Restart development server
npm run dev

# Check file watching limits (Linux)
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

#### Issue: TypeScript Errors Not Showing
**Solutions:**
```bash
# Enable TypeScript checking in Vite
# vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import checker from 'vite-plugin-checker';

export default defineConfig({
  plugins: [
    react(),
    checker({
      typescript: true,
    }),
  ],
});
```

### Import/Export Issues

#### Issue: Named Import Errors
```bash
Error: 'Component' is not exported from './Component'
```

**Solutions:**
```typescript
// ✅ Correct - Named export
export const Component = () => { /* ... */ };

// ✅ Correct - Default export
const Component = () => { /* ... */ };
export default Component;

// ✅ Correct - Import named export
import { Component } from './Component';

// ✅ Correct - Import default export
import Component from './Component';

// ❌ Incorrect - Mixed up imports
import Component from './Component'; // when it's a named export
import { Component } from './Component'; // when it's a default export
```

## 🏗️ Build Issues

### Build Failures

#### Issue: TypeScript Compilation Errors
```bash
Error: Type 'string' is not assignable to type 'number'
```

**Solutions:**
```bash
# Run TypeScript check
npx tsc --noEmit

# Fix type errors in code
interface Props {
  value: number; // Ensure correct types
}

# Use type assertions carefully
const numericValue = value as number;

# Enable strict mode gradually
{
  "compilerOptions": {
    "strict": false, // Start with false
    "noImplicitAny": true, // Enable gradually
    "strictNullChecks": true
  }
}
```

#### Issue: Memory Issues During Build
```bash
Error: JavaScript heap out of memory
```

**Solutions:**
```bash
# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=4096" npm run build

# Or set in package.json
{
  "scripts": {
    "build": "NODE_OPTIONS='--max-old-space-size=4096' vite build"
  }
}

# Optimize bundle size
# vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu']
        }
      }
    }
  }
});
```

#### Issue: Asset Optimization Failures
```bash
Error: Failed to optimize image
```

**Solutions:**
```bash
# Check image formats and sizes
# Supported formats: jpg, png, gif, svg, webp

# Optimize images manually
npm install -g imagemin-cli
imagemin src/assets/*.{jpg,png} --out-dir=src/assets/optimized

# Configure Vite for asset handling
export default defineConfig({
  assetsInclude: ['**/*.png', '**/*.jpg', '**/*.svg']
});
```

### Bundle Size Issues

#### Issue: Large Bundle Size
```bash
Warning: asset size limit: The following asset(s) exceed the recommended size limit
```

**Solutions:**
```bash
# Analyze bundle size
npm install -g webpack-bundle-analyzer
npx vite-bundle-analyzer dist

# Implement code splitting
const LazyComponent = lazy(() => import('./LazyComponent'));

# Use dynamic imports
const loadComponent = async () => {
  const { Component } = await import('./Component');
  return Component;
};

# Optimize dependencies
# Remove unused dependencies
npm uninstall unused-package

# Use lighter alternatives
# Instead of moment.js, use date-fns
npm uninstall moment
npm install date-fns
```

## 🚀 Runtime Issues

### Component Rendering Issues

#### Issue: Components Not Rendering
```bash
Error: Cannot read property 'map' of undefined
```

**Solutions:**
```typescript
// ✅ Safe rendering with default values
const items = data?.items || [];
return (
  <div>
    {items.map(item => (
      <div key={item.id}>{item.name}</div>
    ))}
  </div>
);

// ✅ Conditional rendering
return (
  <div>
    {data?.items && data.items.map(item => (
      <div key={item.id}>{item.name}</div>
    ))}
  </div>
);

// ✅ Loading states
if (loading) return <div>Loading...</div>;
if (error) return <div>Error: {error.message}</div>;
if (!data) return <div>No data available</div>;
```

#### Issue: Infinite Re-renders
```bash
Error: Too many re-renders. React limits the number of renders
```

**Solutions:**
```typescript
// ❌ Causes infinite re-renders
const Component = () => {
  const [count, setCount] = useState(0);
  
  // This runs on every render
  setCount(count + 1);
  
  return <div>{count}</div>;
};

// ✅ Use useEffect for side effects
const Component = () => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    // Side effect in useEffect
    setCount(prev => prev + 1);
  }, []); // Empty dependency array
  
  return <div>{count}</div>;
};

// ✅ Use useCallback for event handlers
const Component = () => {
  const [items, setItems] = useState([]);
  
  const handleAdd = useCallback(() => {
    setItems(prev => [...prev, newItem]);
  }, []); // Stable reference
  
  return <button onClick={handleAdd}>Add</button>;
};
```

### State Management Issues

#### Issue: State Not Updating
```bash
// State appears to not update immediately
```

**Solutions:**
```typescript
// ❌ State updates are asynchronous
const handleClick = () => {
  setCount(count + 1);
  console.log(count); // Still shows old value
};

// ✅ Use functional updates
const handleClick = () => {
  setCount(prev => {
    const newCount = prev + 1;
    console.log(newCount); // Shows new value
    return newCount;
  });
};

// ✅ Use useEffect to react to state changes
useEffect(() => {
  console.log('Count updated:', count);
}, [count]);
```

#### Issue: Stale Closures
```bash
// Event handlers capture old state values
```

**Solutions:**
```typescript
// ❌ Stale closure
const Component = () => {
  const [count, setCount] = useState(0);
  
  const handleClick = () => {
    setTimeout(() => {
      setCount(count + 1); // Uses stale count value
    }, 1000);
  };
  
  return <button onClick={handleClick}>Increment</button>;
};

// ✅ Use functional updates
const Component = () => {
  const [count, setCount] = useState(0);
  
  const handleClick = () => {
    setTimeout(() => {
      setCount(prev => prev + 1); // Always uses current value
    }, 1000);
  };
  
  return <button onClick={handleClick}>Increment</button>;
};
```

### API Integration Issues

#### Issue: CORS Errors
```bash
Error: Access to fetch at 'https://api.example.com' from origin 'http://localhost:3600' has been blocked by CORS policy
```

**Solutions:**
```typescript
// Development proxy in vite.config.ts
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'https://api.example.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
});

// Or use environment variables for different environments
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
```

#### Issue: Network Request Failures
```bash
Error: Network request failed
```

**Solutions:**
```typescript
// ✅ Implement retry logic
const fetchWithRetry = async (url: string, options: RequestInit, retries = 3) => {
  try {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response;
  } catch (error) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return fetchWithRetry(url, options, retries - 1);
    }
    throw error;
  }
};

// ✅ Handle different error types
const handleApiError = (error: unknown) => {
  if (error instanceof TypeError) {
    // Network error
    return 'Network connection failed';
  } else if (error instanceof Error) {
    // Other errors
    return error.message;
  }
  return 'Unknown error occurred';
};
```

## 🧪 Testing Issues

### Test Failures

#### Issue: Tests Timing Out
```bash
Error: Timeout - Async callback was not invoked within the 5000ms timeout
```

**Solutions:**
```typescript
// Increase timeout for specific tests
it('handles slow operation', async () => {
  // Test implementation
}, 10000); // 10 second timeout

// Or configure globally
// vitest.config.ts
export default defineConfig({
  test: {
    testTimeout: 10000
  }
});

// Use waitFor with custom timeout
await waitFor(() => {
  expect(screen.getByText('Loaded')).toBeInTheDocument();
}, { timeout: 10000 });
```

#### Issue: Mock Not Working
```bash
Error: Cannot spy on a property that is not defined
```

**Solutions:**
```typescript
// ✅ Mock before importing
jest.mock('../api/loadouts', () => ({
  fetchLoadouts: jest.fn()
}));

// ✅ Mock with proper typing
const mockFetchLoadouts = fetchLoadouts as jest.MockedFunction<typeof fetchLoadouts>;

// ✅ Mock global objects
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  },
  writable: true,
});
```

#### Issue: Async Test Failures
```bash
Error: Unable to find an element with the text: "Expected text"
```

**Solutions:**
```typescript
// ❌ Not waiting for async operations
it('displays data', () => {
  render(<AsyncComponent />);
  expect(screen.getByText('Data loaded')).toBeInTheDocument();
});

// ✅ Wait for async operations
it('displays data', async () => {
  render(<AsyncComponent />);
  await waitFor(() => {
    expect(screen.getByText('Data loaded')).toBeInTheDocument();
  });
});

// ✅ Use findBy queries (automatically wait)
it('displays data', async () => {
  render(<AsyncComponent />);
  const element = await screen.findByText('Data loaded');
  expect(element).toBeInTheDocument();
});
```

## ⚡ Performance Issues

### Slow Rendering

#### Issue: Component Re-renders Too Often
**Solutions:**
```typescript
// ✅ Use React.memo for expensive components
const ExpensiveComponent = React.memo(({ data }) => {
  return <div>{/* Expensive rendering */}</div>;
});

// ✅ Use useMemo for expensive calculations
const Component = ({ items }) => {
  const expensiveValue = useMemo(() => {
    return items.reduce((sum, item) => sum + item.value, 0);
  }, [items]);
  
  return <div>{expensiveValue}</div>;
};

// ✅ Use useCallback for stable function references
const Component = ({ onItemClick }) => {
  const handleClick = useCallback((id) => {
    onItemClick(id);
  }, [onItemClick]);
  
  return <button onClick={() => handleClick(1)}>Click</button>;
};
```

#### Issue: Large Lists Performance
**Solutions:**
```typescript
// ✅ Implement virtualization for large lists
import { FixedSizeList as List } from 'react-window';

const VirtualizedList = ({ items }) => (
  <List
    height={600}
    itemCount={items.length}
    itemSize={50}
    itemData={items}
  >
    {({ index, style, data }) => (
      <div style={style}>
        {data[index].name}
      </div>
    )}
  </List>
);

// ✅ Implement pagination
const PaginatedList = ({ items, pageSize = 10 }) => {
  const [currentPage, setCurrentPage] = useState(1);
  
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, currentPage, pageSize]);
  
  return (
    <div>
      {paginatedItems.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
};
```

### Memory Leaks

#### Issue: Memory Usage Keeps Growing
**Solutions:**
```typescript
// ✅ Clean up event listeners
useEffect(() => {
  const handleResize = () => {
    // Handle resize
  };
  
  window.addEventListener('resize', handleResize);
  
  return () => {
    window.removeEventListener('resize', handleResize);
  };
}, []);

// ✅ Cancel pending requests
useEffect(() => {
  const controller = new AbortController();
  
  fetch('/api/data', { signal: controller.signal })
    .then(response => response.json())
    .then(data => setData(data))
    .catch(error => {
      if (error.name !== 'AbortError') {
        console.error('Fetch error:', error);
      }
    });
  
  return () => {
    controller.abort();
  };
}, []);

// ✅ Clear timers and intervals
useEffect(() => {
  const timer = setInterval(() => {
    // Do something
  }, 1000);
  
  return () => {
    clearInterval(timer);
  };
}, []);
```

## 🚀 Deployment Issues

### Build Deployment Failures

#### Issue: Environment Variables Not Available
```bash
Error: import.meta.env.VITE_API_URL is undefined
```

**Solutions:**
```bash
# Ensure variables start with VITE_
VITE_API_URL=https://api.example.com  # ✅ Correct
API_URL=https://api.example.com       # ❌ Won't work

# Check environment file is loaded
# .env.production
VITE_API_URL=https://api.example.com

# Verify in build process
console.log('Environment:', import.meta.env);
```

#### Issue: Routing Issues (404 on Refresh)
**Solutions:**
```bash
# Netlify - Create _redirects file
/*    /index.html   200

# Apache - Create .htaccess
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.html [QSA,L]

# Nginx - Configure server block
location / {
  try_files $uri $uri/ /index.html;
}
```

#### Issue: Static Assets Not Loading
**Solutions:**
```typescript
// Configure base path in vite.config.ts
export default defineConfig({
  base: '/your-app/', // For subdirectory deployment
  
  build: {
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        assetFileNames: 'assets/[name].[hash][extname]'
      }
    }
  }
});
```

## 🌐 Browser Compatibility

### Older Browser Issues

#### Issue: Modern JavaScript Features Not Supported
**Solutions:**
```typescript
// Configure Vite for older browsers
// vite.config.ts
export default defineConfig({
  build: {
    target: 'es2015', // Support older browsers
    
    rollupOptions: {
      output: {
        format: 'es'
      }
    }
  },
  
  esbuild: {
    target: 'es2015'
  }
});

// Add polyfills if needed
npm install core-js
```

#### Issue: CSS Features Not Supported
**Solutions:**
```css
/* Use autoprefixer for vendor prefixes */
/* postcss.config.js */
module.exports = {
  plugins: {
    autoprefixer: {},
  },
}

/* Provide fallbacks for CSS Grid */
.grid-container {
  display: flex; /* Fallback */
  display: grid; /* Modern browsers */
}

/* Use CSS custom properties with fallbacks */
.element {
  color: #333; /* Fallback */
  color: var(--text-color, #333);
}
```

## 🔧 Environment Issues

### Node.js Version Issues

#### Issue: Package Compatibility
```bash
Error: Package requires Node.js version >=18.0.0
```

**Solutions:**
```bash
# Use Node Version Manager
nvm install 18
nvm use 18
nvm alias default 18

# Or update package.json
{
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=8.0.0"
  }
}

# Check current versions
node --version
npm --version
```

### Package Manager Issues

#### Issue: Lock File Conflicts
```bash
Error: Package lock file conflicts
```

**Solutions:**
```bash
# Remove lock files and node_modules
rm -rf node_modules package-lock.json yarn.lock

# Reinstall with preferred package manager
npm install

# Or use specific package manager
npm ci  # For CI environments
yarn install --frozen-lockfile  # For Yarn
```

#### Issue: Dependency Conflicts
```bash
Error: Conflicting peer dependencies
```

**Solutions:**
```bash
# Check dependency tree
npm ls

# Install peer dependencies manually
npm install @types/react@^18.0.0

# Use --legacy-peer-deps flag (temporary fix)
npm install --legacy-peer-deps

# Update dependencies
npm update
npm audit fix
```

## ❌ Common Error Messages

### "Cannot read property 'X' of undefined"
```typescript
// ✅ Safe property access
const value = data?.property?.nestedProperty;

// ✅ Default values
const items = data?.items || [];

// ✅ Type guards
if (data && 'property' in data) {
  console.log(data.property);
}
```

### "Module not found: Can't resolve 'X'"
```bash
# Check file exists and path is correct
ls src/components/Component.tsx

# Check import statement
import { Component } from '@/components/Component'; // ✅
import { Component } from './components/Component'; // ✅
import { Component } from 'components/Component'; // ❌ Missing path

# Check tsconfig.json paths
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### "Hydration failed because the initial UI does not match"
```typescript
// ✅ Ensure consistent rendering
const Component = () => {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) {
    return <div>Loading...</div>; // Consistent placeholder
  }
  
  return <div>{/* Client-side content */}</div>;
};
```

## 🔍 Debug Tools

### Browser DevTools

#### React Developer Tools
```bash
# Install React DevTools extension
# Chrome: https://chrome.google.com/webstore/detail/react-developer-tools/
# Firefox: https://addons.mozilla.org/en-US/firefox/addon/react-devtools/

# Use Profiler to identify performance issues
# Components tab to inspect component tree and props
```

#### Network Tab
```bash
# Monitor API requests
# Check request/response headers
# Verify request payloads
# Check for failed requests
```

### Console Debugging

#### Debug Logging
```typescript
// Environment-based logging
const debug = import.meta.env.VITE_DEBUG === 'true';

const log = (...args: any[]) => {
  if (debug) {
    console.log('[DEBUG]', ...args);
  }
};

// Component debugging
const Component = (props) => {
  console.log('Component props:', props);
  
  useEffect(() => {
    console.log('Component mounted');
    return () => console.log('Component unmounted');
  }, []);
  
  return <div>Component</div>;
};
```

#### Performance Monitoring
```typescript
// Measure render performance
const Component = () => {
  const renderStart = performance.now();
  
  useEffect(() => {
    const renderEnd = performance.now();
    console.log(`Render time: ${renderEnd - renderStart}ms`);
  });
  
  return <div>Component</div>;
};

// Monitor API performance
const fetchData = async () => {
  const start = performance.now();
  
  try {
    const response = await fetch('/api/data');
    const data = await response.json();
    
    const end = performance.now();
    console.log(`API call took ${end - start}ms`);
    
    return data;
  } catch (error) {
    console.error('API error:', error);
    throw error;
  }
};
```

### VS Code Debugging

#### Launch Configuration
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug React App",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/vite",
      "args": ["dev"],
      "console": "integratedTerminal",
      "env": {
        "NODE_ENV": "development"
      }
    }
  ]
}
```

---

If you encounter an issue not covered in this guide, please:

1. Check the browser console for error messages
2. Review the network tab for failed requests
3. Check the React DevTools for component issues
4. Search existing GitHub issues
5. Create a new issue with detailed reproduction steps

For additional support, refer to the main documentation or contact the development team.