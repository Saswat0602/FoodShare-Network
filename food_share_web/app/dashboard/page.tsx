'use client';


import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { 
  Package, 
  Heart, 
  TrendingUp, 
  Plus, 
  Search,
  Clock
} from 'lucide-react';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import { Button } from '@/components/ui/button';
import { RootState, AppDispatch } from '../../redux/store';
import { fetchDonations } from '../../redux/slices/donationsSlice';
import { fetchClaims } from '../../redux/slices/claimsSlice';
import StatsCard from '../../components/dashboard/StatsCard';
import Card from '../../components/common/Card';
import ActionButton from '../../components/common/ActionButton';


const DashboardPage = () => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { donations } = useSelector((state: RootState) => state.donations);
  const { claims } = useSelector((state: RootState) => state.claims);

  useEffect(() => {
    // Redirect admin users to admin panel
    if (user?.role === 'ADMIN') {
      router.push('/admin');
      return;
    }
    

    dispatch(fetchDonations({}));
    dispatch(fetchClaims({}));
  }, [dispatch, user, router]);

  const recentClaims = claims?.slice(0, 3) || [];

  const stats = {
    totalDonations: donations?.length || 0,
    totalClaims: claims?.length || 0,
    activeDonations: donations?.filter(d => d.status === 'ACTIVE').length || 0,
    foodSaved: donations?.reduce((acc, d) => acc + (d.quantity || 0), 0) || 0,
  };



  return (
    <ProtectedRoute>
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 py-6">
      {/* Clean Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
          Welcome back, {user?.fullName || user?.profile?.displayName || 'Friend'}!
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto px-4">
          Your food sharing dashboard - make a difference in your community today.
        </p>
      </div>

      {/* Global Search Section */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-gradient-to-r from-primary/5 to-success/5 rounded-xl p-6 sm:p-8 border border-border/50">
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Find What You Need
            </h2>
            <p className="text-muted-foreground">
              Search donations, users, claims, and more across the platform
            </p>
          </div>
          <div className="max-w-2xl mx-auto">
            <GlobalSearch
              placeholder="Search donations, users, claims..."
              className="w-full"
            />
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => router.push('/search-global')}
                className="hover:shadow-md transition-shadow"
              >
                Advanced Search
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => router.push('/donations')}
                className="hover:shadow-md transition-shadow"
              >
                Browse All Donations
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions - Responsive */}
      <div className="flex flex-col sm:flex-row justify-center gap-4 px-4">
        <ActionButton 
          size="lg"
          className="bg-primary hover:bg-primary/90 px-6 sm:px-8 py-3 w-full sm:w-auto"
          onClick={() => router.push('/donations/create')}
        >
          <Plus className="h-5 w-5 mr-2" />
          Donate Food
        </ActionButton>
        <ActionButton 
          size="lg"
          variant="outline"
          className="px-6 sm:px-8 py-3 w-full sm:w-auto"
          onClick={() => router.push('/search')}
        >
          <Search className="h-5 w-5 mr-2" />
          Find Food
        </ActionButton>
      </div>

      {/* Essential Stats - Responsive */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <StatsCard
            title="My Donations"
            value={stats.totalDonations}
            description="Items shared"
            icon={Package}
            color="blue"
            trend={{
              value: 12,
              isPositive: true,
              label: 'this week'
            }}
          />
          <StatsCard
            title="Available Now"
            value={stats.activeDonations}
            description="Ready to claim"
            icon={Heart}
            color="green"
            trend={{
              value: 8,
              isPositive: true,
              label: 'this week'
            }}
          />
          <StatsCard
            title="Food Saved"
            value={`${stats.foodSaved} kg`}
            description="From waste"
            icon={TrendingUp}
            color="orange"
            trend={{
              value: 23,
              isPositive: true,
              label: 'this week'
            }}
          />
        </div>
      </div>

      {/* Clean Main Content - Responsive */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Quick Access Cards */}
          <div className="space-y-4 sm:space-y-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-center">Quick Access</h2>
            
            {/* Donate Food Card */}
            <Card className="p-4 sm:p-6 lg:p-8 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/donations/create')}>
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Plus className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Donate Food</h3>
                  <p className="text-muted-foreground text-sm sm:text-base">Share surplus food with your community and help reduce waste</p>
                </div>
              </div>
            </Card>

  

            {/* View My Donations Card */}
            <Card className="p-4 sm:p-6 lg:p-8 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/donations')}>
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Package className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">My Donations</h3>
                  <p className="text-muted-foreground text-sm sm:text-base">Manage your shared food items and track their status</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Recent Activity - Responsive */}
          <div className="space-y-4 sm:space-y-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-center">Recent Activity</h2>
            
            <Card className="p-4 sm:p-6 lg:p-8">
              <div className="space-y-4 sm:space-y-6">
                {recentClaims.length > 0 ? (
                  recentClaims.slice(0, 3).map((claim) => (
                    <div key={claim.id} className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0">
                        <Heart className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm sm:text-base font-medium">Food claimed successfully</p>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          {new Date(claim.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 sm:py-12">
                    <Clock className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-muted-foreground mb-4 sm:mb-6" />
                    <p className="text-base sm:text-lg text-muted-foreground mb-2">No recent activity</p>
                    <p className="text-sm sm:text-base text-muted-foreground">Start sharing food to see activity here!</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
    </ProtectedRoute>
  );
};

export default DashboardPage;