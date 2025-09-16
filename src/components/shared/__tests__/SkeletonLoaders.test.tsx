import React from 'react';
import { render, screen } from '@testing-library/react';
import {
  KPICardSkeleton,
  ChartSkeleton,
  TableSkeleton,
  DashboardSkeleton,
  LoadingSpinner,
  InlineLoader
} from '../SkeletonLoaders';

describe('SkeletonLoaders', () => {
  describe('KPICardSkeleton', () => {
    it('renders KPI card skeleton structure', () => {
      render(<KPICardSkeleton />);
      
      // Should have card structure with animate-pulse classes
      const pulseElements = document.querySelectorAll('.animate-pulse');
      expect(pulseElements.length).toBeGreaterThan(0);
    });
  });

  describe('ChartSkeleton', () => {
    it('renders chart skeleton with default height', () => {
      render(<ChartSkeleton />);
      
      const pulseElements = document.querySelectorAll('.animate-pulse');
      expect(pulseElements.length).toBeGreaterThan(0);
    });

    it('renders chart skeleton with custom height', () => {
      render(<ChartSkeleton height={400} />);
      
      const pulseElements = document.querySelectorAll('.animate-pulse');
      expect(pulseElements.length).toBeGreaterThan(0);
    });
  });

  describe('TableSkeleton', () => {
    it('renders table skeleton with default rows and columns', () => {
      render(<TableSkeleton />);
      
      const pulseElements = document.querySelectorAll('.animate-pulse');
      // Should have header + 5 rows * 4 columns + title/description
      expect(pulseElements.length).toBeGreaterThan(20);
    });

    it('renders table skeleton with custom rows and columns', () => {
      render(<TableSkeleton rows={3} columns={2} />);
      
      const pulseElements = document.querySelectorAll('.animate-pulse');
      // Should have header + 3 rows * 2 columns + title/description
      expect(pulseElements.length).toBeGreaterThan(8);
    });
  });

  describe('DashboardSkeleton', () => {
    it('renders complete dashboard skeleton', () => {
      render(<DashboardSkeleton />);
      
      const pulseElements = document.querySelectorAll('.animate-pulse');
      // Should have multiple sections with many skeletons
      expect(pulseElements.length).toBeGreaterThan(30);
    });
  });

  describe('LoadingSpinner', () => {
    it('renders spinner with default size', () => {
      render(<LoadingSpinner />);
      
      const spinner = document.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });

    it('renders spinner with small size', () => {
      render(<LoadingSpinner size="sm" />);
      
      const spinner = document.querySelector('.h-4.w-4');
      expect(spinner).toBeInTheDocument();
    });

    it('renders spinner with large size', () => {
      render(<LoadingSpinner size="lg" />);
      
      const spinner = document.querySelector('.h-8.w-8');
      expect(spinner).toBeInTheDocument();
    });
  });

  describe('InlineLoader', () => {
    it('renders inline loader with default message', () => {
      render(<InlineLoader />);
      
      expect(screen.getByText('Loading...')).toBeInTheDocument();
      const spinner = document.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });

    it('renders inline loader with custom message', () => {
      render(<InlineLoader message="Fetching data..." />);
      
      expect(screen.getByText('Fetching data...')).toBeInTheDocument();
    });
  });
});