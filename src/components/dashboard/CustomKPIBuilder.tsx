import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

import { Switch } from '../ui/switch';
import { Alert, AlertDescription } from '../ui/alert';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '../ui/dialog';
import {
    TrendingUp,
    DollarSign,
    Package,
    Truck,
    Users,
    BarChart3,
    PieChart,
    Target,
    Clock,
    CheckCircle,
    Plus,
    X,
    AlertCircle
} from 'lucide-react';
import {
    CustomKPIConfig,
    KPIValidationError,
    KPI_DATA_SOURCES,
    KPI_FIELDS,
    KPI_ICONS,
    FilterConfig
} from '../../lib/types/kpi';

const ICON_MAP = {
    TrendingUp,
    DollarSign,
    Package,
    Truck,
    Users,
    BarChart3,
    PieChart,
    Target,
    Clock,
    CheckCircle
};

interface CustomKPIBuilderProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (config: Partial<CustomKPIConfig>) => Promise<{ success: boolean; errors?: KPIValidationError[] }>;
    editingKPI?: CustomKPIConfig | null;
}

export function CustomKPIBuilder({ isOpen, onClose, onSave, editingKPI }: CustomKPIBuilderProps) {
    const [formData, setFormData] = useState<Partial<CustomKPIConfig>>({
        title: '',
        dataSource: '',
        calculation: {
            type: 'count',
            field: '',
            aggregationPeriod: 'month'
        },
        displayFormat: {
            type: 'number',
            decimals: 0,
            showTrend: true
        },
        color: '#18c3b2',
        icon: 'TrendingUp',
        filters: []
    });

    const [errors, setErrors] = useState<KPIValidationError[]>([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (editingKPI) {
            setFormData(editingKPI);
        } else {
            // Reset form for new KPI
            setFormData({
                title: '',
                dataSource: '',
                calculation: {
                    type: 'count',
                    field: '',
                    aggregationPeriod: 'month'
                },
                displayFormat: {
                    type: 'number',
                    decimals: 0,
                    showTrend: true
                },
                color: '#18c3b2',
                icon: 'TrendingUp',
                filters: []
            });
        }
        setErrors([]);
    }, [editingKPI, isOpen]);

    const handleSave = async () => {
        setSaving(true);
        setErrors([]);

        try {
            const result = await onSave(formData);
            if (result.success) {
                onClose();
            } else if (result.errors) {
                setErrors(result.errors);
            }
        } catch (error) {
            setErrors([{ field: 'general', message: 'Failed to save KPI' }]);
        } finally {
            setSaving(false);
        }
    };

    const updateFormData = (field: string, value: any) => {
        setFormData(prev => {
            const keys = field.split('.');
            if (keys.length === 1) {
                return { ...prev, [field]: value };
            } else {
                const [parent, child] = keys;
                const parentValue = prev[parent as keyof typeof prev];
                return {
                    ...prev,
                    [parent]: {
                        ...(typeof parentValue === 'object' && parentValue !== null ? parentValue : {}),
                        [child]: value
                    }
                };
            }
        });
    };

    const addFilter = () => {
        const newFilter: FilterConfig = {
            field: '',
            operator: 'equals',
            value: ''
        };
        setFormData(prev => ({
            ...prev,
            filters: [...(prev.filters || []), newFilter]
        }));
    };

    const removeFilter = (index: number) => {
        setFormData(prev => ({
            ...prev,
            filters: prev.filters?.filter((_, i) => i !== index) || []
        }));
    };

    const updateFilter = (index: number, field: keyof FilterConfig, value: string) => {
        setFormData(prev => ({
            ...prev,
            filters: prev.filters?.map((filter, i) =>
                i === index ? { ...filter, [field]: value } : filter
            ) || []
        }));
    };

    const getFieldError = (field: string) => {
        return errors.find(error => error.field === field)?.message;
    };

    const availableFields = formData.dataSource
        ? KPI_FIELDS[formData.dataSource as keyof typeof KPI_FIELDS] || []
        : [];

    const IconComponent = formData.icon ? ICON_MAP[formData.icon as keyof typeof ICON_MAP] : TrendingUp;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {editingKPI ? 'Edit Custom KPI' : 'Create Custom KPI'}
                    </DialogTitle>
                    <DialogDescription>
                        Configure a custom KPI to track specific metrics on your dashboard.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* General Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">General Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) => updateFormData('title', e.target.value)}
                                    placeholder="Enter KPI title"
                                    className={getFieldError('title') ? 'border-red-500' : ''}
                                />
                                {getFieldError('title') && (
                                    <p className="text-sm text-red-500 mt-1">{getFieldError('title')}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="dataSource">Data Source</Label>
                                    <Select
                                        value={formData.dataSource}
                                        onValueChange={(value) => updateFormData('dataSource', value)}
                                    >
                                        <SelectTrigger className={getFieldError('dataSource') ? 'border-red-500' : ''}>
                                            <SelectValue placeholder="Select data source" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {KPI_DATA_SOURCES.map(source => (
                                                <SelectItem key={source.value} value={source.value}>
                                                    {source.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {getFieldError('dataSource') && (
                                        <p className="text-sm text-red-500 mt-1">{getFieldError('dataSource')}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="icon">Icon</Label>
                                    <Select
                                        value={formData.icon}
                                        onValueChange={(value) => updateFormData('icon', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select icon" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {KPI_ICONS.map(icon => {
                                                const Icon = ICON_MAP[icon as keyof typeof ICON_MAP];
                                                return (
                                                    <SelectItem key={icon} value={icon}>
                                                        <div className="flex items-center gap-2">
                                                            <Icon className="h-4 w-4" />
                                                            {icon}
                                                        </div>
                                                    </SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="color">Color</Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="color"
                                        type="color"
                                        value={formData.color}
                                        onChange={(e) => updateFormData('color', e.target.value)}
                                        className="w-16 h-10 p-1 border rounded"
                                    />
                                    <Input
                                        value={formData.color}
                                        onChange={(e) => updateFormData('color', e.target.value)}
                                        placeholder="#18c3b2"
                                        className={`flex-1 ${getFieldError('color') ? 'border-red-500' : ''}`}
                                    />
                                </div>
                                {getFieldError('color') && (
                                    <p className="text-sm text-red-500 mt-1">{getFieldError('color')}</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Calculation Configuration */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Calculation</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="calculationType">Calculation Type</Label>
                                    <Select
                                        value={formData.calculation?.type}
                                        onValueChange={(value) => updateFormData('calculation.type', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select calculation" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="count">Count</SelectItem>
                                            <SelectItem value="sum">Sum</SelectItem>
                                            <SelectItem value="average">Average</SelectItem>
                                            <SelectItem value="percentage">Percentage</SelectItem>
                                            <SelectItem value="custom">Custom Formula</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="field">Field</Label>
                                    <Select
                                        value={formData.calculation?.field}
                                        onValueChange={(value) => updateFormData('calculation.field', value)}
                                        disabled={!formData.dataSource}
                                    >
                                        <SelectTrigger className={getFieldError('calculation.field') ? 'border-red-500' : ''}>
                                            <SelectValue placeholder="Select field" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableFields.map(field => (
                                                <SelectItem key={field.value} value={field.value}>
                                                    {field.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {getFieldError('calculation.field') && (
                                        <p className="text-sm text-red-500 mt-1">{getFieldError('calculation.field')}</p>
                                    )}
                                </div>
                            </div>

                            {formData.calculation?.type === 'custom' && (
                                <div>
                                    <Label htmlFor="customFormula">Custom Formula</Label>
                                    <Input
                                        id="customFormula"
                                        value={formData.calculation?.customFormula || ''}
                                        onChange={(e) => updateFormData('calculation.customFormula', e.target.value)}
                                        placeholder="e.g., SUM(amount) / COUNT * 100"
                                        className={getFieldError('calculation.customFormula') ? 'border-red-500' : ''}
                                    />
                                    {getFieldError('calculation.customFormula') && (
                                        <p className="text-sm text-red-500 mt-1">{getFieldError('calculation.customFormula')}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Available functions: COUNT, SUM(field), AVG(field)
                                    </p>
                                </div>
                            )}

                            <div>
                                <Label htmlFor="aggregationPeriod">Aggregation Period</Label>
                                <Select
                                    value={formData.calculation?.aggregationPeriod}
                                    onValueChange={(value) => updateFormData('calculation.aggregationPeriod', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select period" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="day">Daily</SelectItem>
                                        <SelectItem value="week">Weekly</SelectItem>
                                        <SelectItem value="month">Monthly</SelectItem>
                                        <SelectItem value="quarter">Quarterly</SelectItem>
                                        <SelectItem value="year">Yearly</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Display Format */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Display Format</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <Label htmlFor="displayType">Format Type</Label>
                                    <Select
                                        value={formData.displayFormat?.type}
                                        onValueChange={(value) => updateFormData('displayFormat.type', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select format" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="number">Number</SelectItem>
                                            <SelectItem value="currency">Currency</SelectItem>
                                            <SelectItem value="percentage">Percentage</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="decimals">Decimal Places</Label>
                                    <Select
                                        value={formData.displayFormat?.decimals?.toString()}
                                        onValueChange={(value) => updateFormData('displayFormat.decimals', parseInt(value))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Decimals" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="0">0</SelectItem>
                                            <SelectItem value="1">1</SelectItem>
                                            <SelectItem value="2">2</SelectItem>
                                            <SelectItem value="3">3</SelectItem>
                                            <SelectItem value="4">4</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-center space-x-2 pt-6">
                                    <Switch
                                        id="showTrend"
                                        checked={formData.displayFormat?.showTrend}
                                        onCheckedChange={(checked) => updateFormData('displayFormat.showTrend', checked)}
                                    />
                                    <Label htmlFor="showTrend">Show Trend</Label>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="prefix">Prefix</Label>
                                    <Input
                                        id="prefix"
                                        value={formData.displayFormat?.prefix || ''}
                                        onChange={(e) => updateFormData('displayFormat.prefix', e.target.value)}
                                        placeholder="e.g., $, #"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="suffix">Suffix</Label>
                                    <Input
                                        id="suffix"
                                        value={formData.displayFormat?.suffix || ''}
                                        onChange={(e) => updateFormData('displayFormat.suffix', e.target.value)}
                                        placeholder="e.g., %, units"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Filters */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm flex items-center justify-between">
                                Filters
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addFilter}
                                >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Filter
                                </Button>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {formData.filters && formData.filters.length > 0 ? (
                                <div className="space-y-3">
                                    {formData.filters.map((filter, index) => (
                                        <div key={index} className="flex items-center gap-2 p-3 border rounded">
                                            <Select
                                                value={filter.field}
                                                onValueChange={(value) => updateFilter(index, 'field', value)}
                                            >
                                                <SelectTrigger className="w-32">
                                                    <SelectValue placeholder="Field" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {availableFields.map(field => (
                                                        <SelectItem key={field.value} value={field.value}>
                                                            {field.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>

                                            <Select
                                                value={filter.operator}
                                                onValueChange={(value) => updateFilter(index, 'operator', value)}
                                            >
                                                <SelectTrigger className="w-32">
                                                    <SelectValue placeholder="Operator" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="equals">Equals</SelectItem>
                                                    <SelectItem value="not_equals">Not Equals</SelectItem>
                                                    <SelectItem value="greater_than">Greater Than</SelectItem>
                                                    <SelectItem value="less_than">Less Than</SelectItem>
                                                    <SelectItem value="contains">Contains</SelectItem>
                                                </SelectContent>
                                            </Select>

                                            <Input
                                                value={filter.value}
                                                onChange={(e) => updateFilter(index, 'value', e.target.value)}
                                                placeholder="Value"
                                                className="flex-1"
                                            />

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeFilter(index)}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">No filters configured</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Preview */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Preview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-3 p-4 border rounded bg-muted/50">
                                <div
                                    className="p-2 rounded"
                                    style={{ backgroundColor: formData.color + '20', color: formData.color }}
                                >
                                    <IconComponent className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-medium">{formData.title || 'KPI Title'}</p>
                                    <p className="text-2xl font-bold">1,234</p>
                                    {formData.displayFormat?.showTrend && (
                                        <Badge variant="secondary" className="text-xs">
                                            +5.2%
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* General Errors */}
                    {errors.some(error => error.field === 'general') && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                {errors.find(error => error.field === 'general')?.message}
                            </AlertDescription>
                        </Alert>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving...' : editingKPI ? 'Update KPI' : 'Create KPI'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}