import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { User, Package, Settings, CheckCircle, Edit, Save, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabaseClient';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Input from '@/components/ui/Input';

const Profile = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('profile');
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  const [profileData, setProfileData] = useState({
    full_name: user?.name || '',
    avatar_url: user?.avatar_url || '',
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (searchParams.get('orderSuccess') === 'true') {
      setShowSuccessMessage(true);
      setActiveTab('orders');
      searchParams.delete('orderSuccess');
      setSearchParams(searchParams);
      setTimeout(() => setShowSuccessMessage(false), 5000);
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (user) {
      setProfileData({
        full_name: user.name,
        avatar_url: user.avatar_url,
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (activeTab === 'orders' && user) {
        setLoadingOrders(true);
        try {
          const { data: ordersData, error: ordersError } = await supabase
            .from('orders')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

          if (ordersError) throw ordersError;
          if (!ordersData || ordersData.length === 0) {
            setOrders([]);
            setLoadingOrders(false);
            return;
          }

          const orderIds = ordersData.map(o => o.id);
          const { data: itemsData, error: itemsError } = await supabase
            .from('order_items')
            .select('*, products(name, image)')
            .in('order_id', orderIds);

          if (itemsError) throw itemsError;

          const ordersWithItems = ordersData.map(order => ({
            ...order,
            items: itemsData.filter(item => item.order_id === order.id)
          }));

          setOrders(ordersWithItems);
        } catch (error) {
          console.error('Error fetching orders:', error);
          toast.error('Failed to fetch orders.');
        } finally {
          setLoadingOrders(false);
        }
      }
    };

    fetchOrders();
  }, [activeTab, user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Please login to view your profile</h2>
          <Button onClick={() => navigate('/login?redirect=/profile')}>
            Login
          </Button>
        </div>
      </div>
    );
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: profileData.full_name, avatar_url: profileData.avatar_url })
      .eq('id', user.id);
    
    if (error) {
      toast.error('Error updating profile: ' + error.message);
    } else {
      toast.success('Profile updated successfully!');
      setIsEditingProfile(false);
    }
    setIsUpdatingProfile(false);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence>
        {showSuccessMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/30 rounded-lg p-4"
          >
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mr-3" />
              <p className="text-green-800 dark:text-green-300 font-medium">Order placed successfully!</p>
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">My Account</h1>
          <p className="text-muted-foreground">Manage your account settings and view your orders</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <Card className="lg:col-span-1 p-6 sticky top-24 self-start">
            <div className="flex items-center space-x-3 mb-6">
              <img
                src={user.avatar_url || `https://ui-avatars.com/api/?name=${user.name}&background=3b82f6&color=fff`}
                alt="User Avatar"
                className="w-12 h-12 rounded-full"
              />
              <div>
                <h3 className="font-semibold text-foreground">{user.name}</h3>
                <p className="text-muted-foreground text-sm truncate">{user.email}</p>
              </div>
            </div>

            <nav className="space-y-2">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? 'secondary' : 'ghost'}
                    onClick={() => setActiveTab(tab.id)}
                    className="w-full justify-start"
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    <span>{tab.label}</span>
                  </Button>
                );
              })}
            </nav>

            <div className="mt-6 pt-6 border-t">
              <Button
                variant="ghost"
                onClick={logout}
                className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                Sign Out
              </Button>
            </div>
          </Card>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'profile' && (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle>Profile Information</CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsEditingProfile(!isEditingProfile)}
                      >
                        {isEditingProfile ? <X className="w-4 h-4 mr-2" /> : <Edit className="w-4 h-4 mr-2" />}
                        {isEditingProfile ? 'Cancel' : 'Edit'}
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleProfileUpdate} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">
                              Full Name
                            </label>
                            <Input
                              type="text"
                              value={profileData.full_name}
                              onChange={(e) => setProfileData(prev => ({ ...prev, full_name: e.target.value }))}
                              disabled={!isEditingProfile}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">
                              Email Address
                            </label>
                            <Input
                              type="email"
                              value={user.email}
                              disabled
                            />
                          </div>
                        </div>
                        {isEditingProfile && (
                          <Button type="submit" disabled={isUpdatingProfile}>
                            <Save className="w-4 h-4 mr-2" />
                            {isUpdatingProfile ? 'Saving...' : 'Save Changes'}
                          </Button>
                        )}
                      </form>
                    </CardContent>
                  </Card>
                )}

                {activeTab === 'orders' && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Order History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {loadingOrders ? (
                        <div className="text-center py-8 text-muted-foreground">Loading orders...</div>
                      ) : orders.length > 0 ? (
                        <div className="space-y-4">
                          {orders.map(order => (
                            <div key={order.id} className="border rounded-lg p-4">
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3">
                                <div>
                                  <p className="font-semibold">Order #{order.id.substring(0, 8)}</p>
                                  <p className="text-muted-foreground text-sm">
                                    Placed on {new Date(order.created_at).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    order.status === 'delivered' 
                                      ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
                                  }`}>
                                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                  </span>
                                  <span className="font-semibold">${parseFloat(order.total).toFixed(2)}</span>
                                </div>
                              </div>
                              <div className="space-y-2 border-t mt-3 pt-3">
                                {order.items.map(item => (
                                  <div key={item.id} className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2">
                                      <img src={item.products.image} alt={item.products.name} className="w-8 h-8 rounded object-cover" />
                                      <span>{item.products.name} × {item.quantity}</span>
                                    </div>
                                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground">No orders found</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {activeTab === 'settings' && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Account Settings</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-lg font-medium mb-3 text-destructive">Danger Zone</h3>
                          <p className="text-muted-foreground mb-4">Permanently delete your account and all associated data. This action is irreversible.</p>
                          <Button variant="destructive">
                            Delete Account
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
