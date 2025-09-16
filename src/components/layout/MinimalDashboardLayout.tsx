import { NavLink, Outlet } from "react-router-dom";

export const MinimalDashboardLayout = () => {
  const navigationItems = [
    { path: "/", label: "Overview" },
    { path: "/loadout-dashboard", label: "Loadout Dashboard" },
    { path: "/delivery", label: "Delivery" },
    { path: "/inventory", label: "Inventory" },
    { path: "/financial", label: "Financial" },
    { path: "/performance", label: "Performance" },
    { path: "/kpi-demo", label: "KPI Demo" },
    { path: "/custom-kpi-demo", label: "Custom KPI Demo" },
    { path: "/loadout-status-demo", label: "Status Chart Demo" },
    { path: "/top-skus-demo", label: "Top SKUs Demo" },
    { path: "/invoice-metrics-demo", label: "Invoice Metrics Demo" },
    { path: "/delivery-analytics-demo", label: "Delivery Analytics Demo" },
    { path: "/loadout-dashboard-demo", label: "Dashboard Demo" },
    { path: "/error-handling-demo", label: "Error Handling Demo" }
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Header */}
      <header style={{ backgroundColor: 'white', padding: '20px', borderBottom: '1px solid #ddd' }}>
        <h1 style={{ color: 'black', margin: 0 }}>Loadout Analytics Dashboard</h1>
        <p style={{ color: '#666', margin: '5px 0 0 0' }}>Real-time insights into your logistics operations</p>
        
        {/* Navigation */}
        <nav style={{ marginTop: '20px' }}>
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '10px',
            overflowX: 'auto',
            paddingBottom: '10px'
          }}>
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                style={({ isActive }) => ({
                  padding: '8px 16px',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: '500',
                  whiteSpace: 'nowrap',
                  backgroundColor: isActive ? '#3b82f6' : '#e5e7eb',
                  color: isActive ? 'white' : '#374151',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main style={{ padding: '20px' }}>
        <Outlet />
      </main>
    </div>
  );
};