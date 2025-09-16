import { Outlet } from "react-router-dom";

export const MinimalLayout = () => {
  return (
    <div style={{ padding: '20px', backgroundColor: 'lightgray', minHeight: '100vh' }}>
      <h1 style={{ color: 'black', marginBottom: '20px' }}>MINIMAL LAYOUT WORKING</h1>
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px' }}>
        <Outlet />
      </div>
    </div>
  );
};