import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { MapPin, Phone, Mail, User, Calendar, Package, DollarSign, Clock, Navigation, CreditCard } from 'lucide-react';
import { Customer } from '@/types/customer';
import { Order } from '@/types/order';
import { fetchOrders } from '@/services/order-service';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { toast } from 'sonner';
import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';

interface CustomerDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
}

const GOOGLE_MAPS_API_KEY = 'AIzaSyAZMBbkSaeToLx3NZSodPA0NP7YmrG24mg';
const mapContainerStyle = { width: '100%', height: '200px' };
const defaultCenter = { lat: 30.0131, lng: 31.2089 }; // Giza, Cairo

const CustomerDetailsDialog: React.FC<CustomerDetailsDialogProps> = ({
  open,
  onOpenChange,
  customer,
}) => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const { settings } = useStoreSettings();
  const storeId = '1'; // TODO: Replace with dynamic storeId if needed
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Load Google Maps script
  const { isLoaded } = useLoadScript({ googleMapsApiKey: GOOGLE_MAPS_API_KEY });

  // CSS classes for RTL/LTR alignment
  const textAlign = isRTL ? 'text-right' : 'text-left';
  const flexDirection = isRTL ? 'flex-row-reverse' : 'flex-row';
  const textAlignOpposite = isRTL ? 'text-left' : 'text-right';
  const marginStart = isRTL ? 'mr-auto' : 'ml-auto';
  const marginEnd = isRTL ? 'ml-auto' : 'mr-auto';

  const loadCustomerOrders = useCallback(async () => {
    if (!customer) return;

    setLoadingOrders(true);
    try {
      const response = await fetchOrders(storeId, {
        customerId: parseInt(customer.id),
        page: 1,
        pageSize: 100, // Get all orders for this customer
      });
      setOrders(response.data || []);
    } catch (error) {
      console.error('Error loading customer orders:', error);
      toast.error(t('failedToLoadCustomerOrders'));
    } finally {
      setLoadingOrders(false);
    }
  }, [customer, storeId, t]);

  // Load customer orders when dialog opens
  useEffect(() => {
    if (open && customer) {
      loadCustomerOrders();
    }
  }, [open, customer, loadCustomerOrders]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    const statusColors: { [key: string]: string } = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Confirmed': 'bg-blue-100 text-blue-800',
      'Preparing': 'bg-orange-100 text-orange-800',
      'Ready': 'bg-purple-100 text-purple-800',
      'OutForDelivery': 'bg-indigo-100 text-indigo-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800',
      'Rejected': 'bg-gray-100 text-gray-800',
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusColor = (status: string) => {
    const statusColors: { [key: string]: string } = {
      'Paid': 'bg-green-100 text-green-800',
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Failed': 'bg-red-100 text-red-800',
      'Refunded': 'bg-blue-100 text-blue-800',
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  };

  const calculateOrderTotals = () => {
    const totalOrders = orders.length;
    const totalSpent = orders.reduce((sum, order) => sum + order.orderEznNetValue, 0);
    const avgOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;
    const completedOrders = orders.filter(order => order.orderStatus === 'Delivered').length;
    const cancelledOrders = orders.filter(order => order.orderStatus === 'Cancelled').length;
    
    return {
      totalOrders,
      totalSpent,
      avgOrderValue,
      completedOrders,
      cancelledOrders,
    };
  };

  const orderTotals = calculateOrderTotals();

  if (!customer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl h-[90vh] p-0 flex flex-col overflow-hidden" dir={isRTL ? 'rtl' : 'ltr'}>
        <DialogHeader className={`p-6 pb-4 border-b flex-shrink-0 ${textAlign}`}>
          <DialogTitle className={`text-2xl font-bold ${textAlign}`}>
            {t('customerDetails')}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
          <div className={`px-6 pt-4 border-b flex-shrink-0 ${textAlign}`}>
            <TabsList className="grid w-full grid-cols-3">
              {isRTL ? (
                <>
                  <TabsTrigger value="analytics">{t('analytics')}</TabsTrigger>
                  <TabsTrigger value="orders">{t('orders')}</TabsTrigger>
                  <TabsTrigger value="overview">{t('overview')}</TabsTrigger>
                </>
              ) : (
                <>
                  <TabsTrigger value="overview">{t('overview')}</TabsTrigger>
                  <TabsTrigger value="orders">{t('orders')}</TabsTrigger>
                  <TabsTrigger value="analytics">{t('analytics')}</TabsTrigger>
                </>
              )}
            </TabsList>
          </div>

          <div className="flex-1 min-h-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-6 space-y-6">{/* Content wrapper for padding */}
              <TabsContent value="overview" className={`space-y-6 mt-0 ${textAlign}`}>
              {/* Customer Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${flexDirection}`}>
                    <User className="h-5 w-5" />
                    {t('customerInformation')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className={`flex items-center gap-2 ${flexDirection} ${textAlign}`}>
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium" dir={isRTL ? "rtl" : "ltr"}>{t('fullName')}{":"}</span>
                        <span className={isRTL ? 'mr-auto' : 'ml-auto'}>{customer.fullName}</span>
                      </div>
                      <div className={`flex items-center gap-2 ${flexDirection} ${textAlign}`}>
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium" dir={isRTL ? "rtl" : "ltr"}>{t('email')}{":"}</span>
                        <span className={isRTL ? 'mr-auto' : 'ml-auto'}>{customer.email}</span>
                      </div>
                      <div className={`flex items-center gap-2 ${flexDirection} ${textAlign}`}>
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium" dir={isRTL ? "rtl" : "ltr"}>{t('phoneNumber')}{":"}</span>
                        <span className={isRTL ? 'mr-auto' : 'ml-auto'}>{customer.phoneNumber}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className={`flex items-center gap-2 ${flexDirection} ${textAlign}`}>
                        <span className="font-medium" dir={isRTL ? "rtl" : "ltr"}>{t('username')}{":"}</span>
                        <span className={isRTL ? 'mr-auto' : 'ml-auto'}>{customer.username}</span>
                      </div>
                      <div className={`flex items-center gap-2 ${flexDirection} ${textAlign}`}>
                        <span className="font-medium" dir={isRTL ? "rtl" : "ltr"}>{t('status')}{":"}</span>
                        <Badge className={`${isRTL ? 'mr-auto' : 'ml-auto'} ${customer.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {customer.isActive ? t('active') : t('inactive')}
                        </Badge>
                      </div>
                      <div className={`flex items-center gap-2 ${flexDirection} ${textAlign}`}>
                        <span className="font-medium" dir={isRTL ? "rtl" : "ltr"}>{t('customerId')}{":"}</span>
                        <span className={`font-mono text-sm ${isRTL ? 'mr-auto' : 'ml-auto'}`}>{customer.id}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Order Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${flexDirection}`}>
                    <Package className="h-5 w-5" />
                    {t('orderSummary')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className={`text-center p-4 bg-blue-50 rounded-lg ${textAlign}`}>
                      <div className="text-2xl font-bold text-blue-600">{orderTotals.totalOrders}</div>
                      <div className="text-sm text-muted-foreground">{t('totalOrders')}</div>
                    </div>
                    <div className={`text-center p-4 bg-green-50 rounded-lg ${textAlign}`}>
                      <div className="text-2xl font-bold text-green-600">{formatCurrency(orderTotals.totalSpent)}</div>
                      <div className="text-sm text-muted-foreground">{t('totalSpent')}</div>
                    </div>
                    <div className={`text-center p-4 bg-purple-50 rounded-lg ${textAlign}`}>
                      <div className="text-2xl font-bold text-purple-600">{formatCurrency(orderTotals.avgOrderValue)}</div>
                      <div className="text-sm text-muted-foreground">{t('avgOrderValue')}</div>
                    </div>
                    <div className={`text-center p-4 bg-orange-50 rounded-lg ${textAlign}`}>
                      <div className="text-2xl font-bold text-orange-600">{orderTotals.completedOrders}</div>
                      <div className="text-sm text-muted-foreground">{t('completedOrders')}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Orders */}
              <Card>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${flexDirection}`}>
                    <Clock className="h-5 w-5" />
                    {t('recentOrders')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingOrders ? (
                    <div className={`text-center py-4 ${textAlign}`}>{t('loading')}...</div>
                  ) : orders.length === 0 ? (
                    <div className={`text-center py-4 text-muted-foreground ${textAlign}`}>
                      {t('noOrdersFound')}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {orders.slice(0, 5).map((order) => (
                        <div key={order.id} className={`flex items-center justify-between p-3 border rounded-lg ${flexDirection}`}>
                          <div className={`flex items-center gap-3 ${flexDirection} ${textAlign}`}>
                            <div className={`text-sm ${textAlign}`}>
                              <div className="font-medium">#{order.orderEznNo}</div>
                              <div className="text-muted-foreground">
                                {order.orderEznDate} • {order.orderEznTime}
                              </div>
                            </div>
                          </div>
                          <div className={`flex items-center gap-2 ${flexDirection}`}>
                            <Badge className={getStatusColor(order.orderStatus)}>
                              {order.orderStatus}
                            </Badge>
                            <span className="font-medium">{formatCurrency(order.orderEznNetValue)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orders" className={`space-y-4 mt-0 ${textAlign}`}>
              <Card>
                <CardHeader>
                  <CardTitle className={textAlign}>{t('allOrders')}</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingOrders ? (
                    <div className={`text-center py-8 ${textAlign}`}>{t('loading')}...</div>
                  ) : orders.length === 0 ? (
                    <div className={`text-center py-8 text-muted-foreground ${textAlign}`}>
                      {t('noOrdersFound')}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <Card key={order.id} className="border">
                          <CardContent className="p-4">
                            <div className={`flex justify-between items-start mb-4 ${flexDirection}`}>
                              <div className={textAlign}>
                                <h3 className="font-semibold text-lg">#{order.orderEznNo}</h3>
                                <div className={`flex items-center gap-4 text-sm text-muted-foreground mt-1 ${flexDirection}`}>
                                  <span className={`flex items-center gap-1 ${flexDirection}`}>
                                    <Calendar className="h-4 w-4" />
                                    {order.orderEznDate} • {order.orderEznTime}
                                  </span>
                                  <span className={`flex items-center gap-1 ${flexDirection}`}>
                                    <CreditCard className="h-4 w-4" />
                                    {order.paymentMethod}
                                  </span>
                                </div>
                              </div>
                              <div className={textAlignOpposite}>
                                <div className={`flex gap-2 mb-2 ${flexDirection}`}>
                                  <Badge className={getStatusColor(order.orderStatus)}>
                                    {order.orderStatus}
                                  </Badge>
                                  <Badge className={getPaymentStatusColor(order.paymentStatus)}>
                                    {order.paymentStatus}
                                  </Badge>
                                </div>
                                <div className="text-lg font-semibold">{formatCurrency(order.orderEznNetValue)}</div>
                              </div>
                            </div>

                            {/* Delivery Address */}
                            {order.address && (
                              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                <div className={`flex items-center gap-2 mb-2 ${flexDirection}`}>
                                  <MapPin className="h-4 w-4" />
                                  <span className="font-medium">{t('deliveryAddress')}</span>
                                </div>
                                <div className={`text-sm space-y-1 ${textAlign}`}>
                                  <div>{order.address.addressName || order.address.address}</div>
                                  <div className="text-muted-foreground">
                                    {order.address.cityName}, {order.address.areaName}
                                  </div>
                                  {order.address.deliveryNotes && (
                                    <div className="text-muted-foreground">
                                      <strong>{t('notes')}:</strong> {order.address.deliveryNotes}
                                    </div>
                                  )}
                                  {order.address.locationLat && order.address.locationLong && (
                                    <div className="mt-2">
                                      <div className={`flex items-center gap-1 text-muted-foreground mb-2 ${flexDirection}`}>
                                        <Navigation className="h-3 w-3" />
                                        <span>{order.address.locationLat}, {order.address.locationLong}</span>
                                      </div>
                                      {/* Google Map showing delivery location */}
                                      {isLoaded && !isNaN(Number(order.address.locationLat)) && !isNaN(Number(order.address.locationLong)) ? (
                                        <div className="rounded-lg overflow-hidden border">
                                          <GoogleMap
                                            mapContainerStyle={mapContainerStyle}
                                            center={{
                                              lat: Number(order.address.locationLat),
                                              lng: Number(order.address.locationLong)
                                            }}
                                            zoom={15}
                                            options={{
                                              disableDefaultUI: true,
                                              zoomControl: true,
                                            }}
                                          >
                                            <Marker 
                                              position={{
                                                lat: Number(order.address.locationLat),
                                                lng: Number(order.address.locationLong)
                                              }}
                                              title={order.address.addressName || t('deliveryAddress')}
                                            />
                                          </GoogleMap>
                                        </div>
                                      ) : (
                                        <div className={`text-xs text-muted-foreground ${textAlign}`}>
                                          {t('mapNotAvailable') || 'Map not available for this location'}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Order Items */}
                            <div className="space-y-2">
                              <h4 className={`font-medium ${textAlign}`}>{t('orderItems')}</h4>
                              {order.itemDetails.map((item, index) => (
                                <div key={index} className={`flex justify-between items-center p-2 bg-gray-50 rounded ${flexDirection}`}>
                                  <div className={`flex items-center gap-3 ${flexDirection}`}>
                                    {item.imageURL && (
                                      <img 
                                        src={item.imageURL} 
                                        alt={item.eznItemName}
                                        className="w-10 h-10 object-cover rounded"
                                      />
                                    )}
                                    <div className={textAlign}>
                                      <div className="font-medium">{item.eznItemName}</div>
                                      <div className="text-sm text-muted-foreground">
                                        {item.eznItemAmount} {item.itemUnit?.nameEN || ''}
                                      </div>
                                    </div>
                                  </div>
                                  <div className={textAlignOpposite}>
                                    <div className="font-medium">{formatCurrency(item.eznNetValue)}</div>
                                    <div className="text-sm text-muted-foreground">
                                       {formatCurrency(item.eznItemNetPrice)}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Order Totals */}
                            <div className="mt-4 pt-4 border-t">
                              <div className={`space-y-1 text-sm ${textAlign}`}>
                                <div className={`flex justify-between ${flexDirection}`}>
                                  <span dir={isRTL ? "rtl" : "ltr"}>{t('subtotal')}{":"}</span>
                                  <span>{formatCurrency(order.orderEznTotal)}</span>
                                </div>
                                {order.orderEznTotalOfferDisValue > 0 && (
                                  <div className={`flex justify-between text-red-600 ${flexDirection}`}>
                                    <span dir={isRTL ? "rtl" : "ltr"}>{t('discount')}{":"}</span>
                                    <span>-{formatCurrency(order.orderEznTotalOfferDisValue)}</span>
                                  </div>
                                )}
                                {order.couponDisVal > 0 && (
                                  <div className={`flex justify-between text-red-600 ${flexDirection}`}>
                                    <span dir={isRTL ? "rtl" : "ltr"}>{t('couponDiscount')}{":"}</span>
                                    <span>-{formatCurrency(order.couponDisVal)}</span>
                                  </div>
                                )}
                                {order.deliveryFee && (
                                  <div className={`flex justify-between ${flexDirection}`}>
                                    <span dir={isRTL ? "rtl" : "ltr"}>{t('deliveryFee')}{":"}</span>
                                    <span>{formatCurrency(order.deliveryFee)}</span>
                                  </div>
                                )}
                                {order.orderEznTotalVatValue > 0 && (
                                  <div className={`flex justify-between ${flexDirection}`}>
                                    <span dir={isRTL ? "rtl" : "ltr"}>{t('vat')}{":"}</span>
                                    <span>{formatCurrency(order.orderEznTotalVatValue)}</span>
                                  </div>
                                )}
                                {order.orderEznTotalTaxValue > 0 && (
                                  <div className={`flex justify-between ${flexDirection}`}>
                                    <span dir={isRTL ? "rtl" : "ltr"}>{t('tax')}{":"}</span>
                                    <span>{formatCurrency(order.orderEznTotalTaxValue)}</span>
                                  </div>
                                )}
                                <Separator />
                                <div className={`flex justify-between font-semibold ${flexDirection}`}>
                                  <span dir={isRTL ? "rtl" : "ltr"}>{t('total')}{":"}</span>
                                  <span>{formatCurrency(order.orderEznNetValue)}</span>
                                </div>
                              </div>
                            </div>

                            {/* Delivery Boy */}
                            {order.deliveryBoyName && (
                              <div className="mt-4 pt-4 border-t">
                                <div className={`text-sm ${textAlign}`}>
                                  <span className="font-medium" dir={isRTL ? "rtl" : "ltr"}>{t('deliveryBoy')}{":"}</span> {order.deliveryBoyName}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className={`space-y-4 mt-0 ${textAlign}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className={textAlign}>{t('orderStatistics')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className={`flex justify-between ${flexDirection}`}>
                        <span dir={isRTL ? "rtl" : "ltr"}>{t('totalOrders')}{":"}</span>
                        <span className="font-semibold">{orderTotals.totalOrders}</span>
                      </div>
                      <div className={`flex justify-between ${flexDirection}`}>
                        <span dir={isRTL ? "rtl" : "ltr"}>{t('completedOrders')}{":"}</span>
                        <span className="font-semibold text-green-600">{orderTotals.completedOrders}</span>
                      </div>
                      <div className={`flex justify-between ${flexDirection}`}>
                        <span dir={isRTL ? "rtl" : "ltr"}>{t('cancelledOrders')}{":"}</span>
                        <span className="font-semibold text-red-600">{orderTotals.cancelledOrders}</span>
                      </div>
                      <div className={`flex justify-between ${flexDirection}`}>
                        <span dir={isRTL ? "rtl" : "ltr"}>{t('successRate')}{":"}</span>
                        <span className="font-semibold">
                          {orderTotals.totalOrders > 0 
                            ? Math.round((orderTotals.completedOrders / orderTotals.totalOrders) * 100) 
                            : 0}%
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className={textAlign}>{t('spendingAnalytics')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className={`flex justify-between ${flexDirection}`}>
                        <span dir={isRTL ? "rtl" : "ltr"}>{t('totalSpent')}{":"}</span>
                        <span className="font-semibold">{formatCurrency(orderTotals.totalSpent)}</span>
                      </div>
                      <div className={`flex justify-between ${flexDirection}`}>
                        <span dir={isRTL ? "rtl" : "ltr"}>{t('avgOrderValue')}{":"}</span>
                        <span className="font-semibold">{formatCurrency(orderTotals.avgOrderValue)}</span>
                      </div>
                      <div className={`flex justify-between ${flexDirection}`}>
                        <span dir={isRTL ? "rtl" : "ltr"}>{t('largestOrder')}{":"}</span>
                        <span className="font-semibold">
                          {orders.length > 0 
                            ? formatCurrency(Math.max(...orders.map(o => o.orderEznNetValue)))
                            : formatCurrency(0)}
                        </span>
                      </div>
                      <div className={`flex justify-between ${flexDirection}`}>
                        <span dir={isRTL ? "rtl" : "ltr"}>{t('smallestOrder')}{":"}</span>
                        <span className="font-semibold">
                          {orders.length > 0 
                            ? formatCurrency(Math.min(...orders.map(o => o.orderEznNetValue)))
                            : formatCurrency(0)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
              </div>
            </ScrollArea>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default CustomerDetailsDialog;
