import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useDashboardFilters } from '@/hooks/use-dashboard-filters';

export default function HookTestDemo() {
  const [testResults, setTestResults] = useState<string[]>([]);

  // Test the dashboard filters hook
  const dashboardFilters = useDashboardFilters({
    persistToStorage: false,
  });

  const runTests = () => {
    const results: string[] = [];
    
    try {
      // Test 1: Dashboard filters hook
      if (dashboardFilters.filters) {
        results.push('✅ Dashboard filters hook loaded successfully');
      } else {
        results.push('❌ Dashboard filters hook failed to load');
      }

      // Test 2: Filter functions
      if (typeof dashboardFilters.setFilters === 'function') {
        results.push('✅ setFilters function available');
      } else {
        results.push('❌ setFilters function missing');
      }

      // Test 3: Presets
      if (Array.isArray(dashboardFilters.presets)) {
        results.push(`✅ Presets loaded: ${dashboardFilters.presets.length} items`);
      } else {
        results.push('❌ Presets not loaded');
      }

      // Test 4: Filter count
      if (typeof dashboardFilters.filterCount === 'number') {
        results.push(`✅ Filter count: ${dashboardFilters.filterCount}`);
      } else {
        results.push('❌ Filter count not available');
      }

    } catch (error) {
      results.push(`❌ Error testing hooks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    setTestResults(results);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Hook Test Demo</h1>
        <p className="text-muted-foreground mt-2">
          Testing individual hooks to identify issues
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hook Tests</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={runTests}>Run Tests</Button>
          
          {testResults.length > 0 && (
            <div className="space-y-2">
              {testResults.map((result, index) => (
                <Alert key={index} variant={result.startsWith('❌') ? 'destructive' : 'default'}>
                  <AlertDescription>{result}</AlertDescription>
                </Alert>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dashboard Filters State</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-sm bg-muted p-4 rounded overflow-auto">
            {JSON.stringify({
              filters: dashboardFilters.filters,
              hasActiveFilters: dashboardFilters.hasActiveFilters,
              filterCount: dashboardFilters.filterCount,
              presetsCount: dashboardFilters.presets?.length,
            }, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}