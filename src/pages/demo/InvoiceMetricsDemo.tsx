import React from 'react';
import { Link } from 'react-router-dom';
import { InvoiceMetricsStatic } from '@/components/dashboard/InvoiceMetricsStatic';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Zap, BarChart3, PieChart, Table, Truck } from 'lucide-react';

export default function InvoiceMetricsDemo() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Invoice Metrics Demo</h1>
        <p className="text-muted-foreground">
          Comprehensive financial analytics and payment tracking dashboard with mock data.
        </p>
      </div>

      <InvoiceMetricsStatic
        className="w-full"
        showTimeFilter={true}
      />

      {/* Demo Navigation */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Demo Navigation</CardTitle>
          <CardDescription>
            Explore other demo pages to see different components in action
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/kpi-demo" className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                KPI Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/custom-kpi-demo" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Custom KPI Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/loadout-status-demo" className="flex items-center gap-2">
                <PieChart className="h-4 w-4" />
                Status Chart Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/top-skus-demo" className="flex items-center gap-2">
                <Table className="h-4 w-4" />
                Top SKUs Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/delivery-analytics-demo" className="flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Delivery Analytics Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}