import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const LoadoutDashboard = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-background">
      <Card>
        <CardHeader>
          <CardTitle>Loadout Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Dashboard content goes here</p>
        </CardContent>
      </Card>
    </div>
  );
};