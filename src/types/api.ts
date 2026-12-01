/**
 * API Data Models & Frontend Contracts for Hestiiya Web
 * Perfectly synced with hestiiya-backend
 */

export interface ApiFoodItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  fullDescription?: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  isVeg: boolean;
  isSignature?: boolean;
  spiceLevel: 1 | 2 | 3;
  preparationTime?: string;
  ingredients?: string[];
  chefNote?: string;
  available: boolean;
  displayOrder?: number;
}

export interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  displayOrder?: number;
  isActive: boolean;
}

export interface CartItem {
  id: string;
  dishId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  isVeg?: boolean;
  notes?: string;
}

export interface OrderItem {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
  image?: string;
}

export interface CreateOrderDto {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress?: string;
  fulfillmentType: 'dine-in' | 'pickup' | 'delivery';
  items: OrderItem[];
  paymentMethod: 'online' | 'cod' | 'upi';
  notes?: string;
  discountCode?: string;
}

export interface OrderStatusHistoryItem {
  status: string;
  timestamp: string;
  actor: string;
  note?: string;
}

export interface OrderResponse {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress?: string;
  fulfillmentType: 'dine-in' | 'pickup' | 'delivery';
  items: OrderItem[];
  subtotal: number;
  taxAmount: number;
  deliveryCharge: number;
  discountAmount: number;
  grandTotal: number;
  paymentMethod: 'online' | 'cod' | 'upi';
  paymentStatus: 'pending' | 'authorized' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'pending' | 'confirmed' | 'preparing' | 'ready_for_pickup' | 'out_for_delivery' | 'completed' | 'cancelled';
  notes?: string;
  statusHistory: OrderStatusHistoryItem[];
  invoiceNumber: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingDto {
  customerName: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  guests: string;
  occasion: string;
  specialRequests?: string;
}

export interface BookingResponse {
  id: string;
  bookingRef?: string;
  customerName: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  guests: string;
  occasion: string;
  specialRequests?: string;
  status: 'new' | 'contacted' | 'confirmed' | 'rescheduled' | 'rejected' | 'completed' | 'cancelled';
  allocatedTable?: string;
  holdPolicy?: string;
  createdAt: string;
}

export interface BookingConfirmationDetails {
  id: string;
  bookingRef: string;
  customerName: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  guests: string;
  occasion: string;
  specialRequests?: string;
  status: string;
  allocatedTable?: string;
  holdPolicy: string;
  restaurantDetails: {
    name: string;
    tagline: string;
    phone: string;
    address: string;
    city: string;
    landmark: string;
    mapQuery: string;
  };
  confirmedAt?: string;
  createdAt: string;
}

export interface CreateBookingResponse {
  success: boolean;
  bookingId: string;
  bookingRef: string;
  message: string;
  booking: BookingResponse;
  confirmation: BookingConfirmationDetails;
}

export interface CreatePartyInquiryDto {
  customerName: string;
  phone: string;
  email?: string;
  eventType: 'birthday' | 'anniversary' | 'corporate' | 'family_gathering' | 'other';
  preferredDate: string;
  guestCount: number;
  budgetRange?: string;
  specialRequirements?: string;
}

export interface PartyInquiryResponse {
  id: string;
  _id?: string;
  customerName: string;
  phone: string;
  email?: string;
  eventType: string;
  preferredDate: string;
  guestCount: number;
  budgetRange?: string;
  specialRequirements?: string;
  status: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface PartyInquiryApiResponse {
  success: boolean;
  inquiryId?: string;
  inquiry: PartyInquiryResponse;
  message: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  dishName?: string;
  source: 'website' | 'google' | 'direct';
  isApproved: boolean;
  staffReply?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  distribution: { 5: number; 4: number; 3: number; 2: number; 1: number };
  popularDishesMentioned: string[];
}

export interface PublicReviewsApiResponse {
  success: boolean;
  reviews: ReviewItem[];
}

export interface SubmitReviewApiResponse {
  success: boolean;
  message: string;
  review?: ReviewItem;
}

export interface CreateReviewDto {
  customerName: string;
  rating: number;
  comment: string;
  dishName?: string;
  source?: 'website' | 'google' | 'direct';
}

export interface RestaurantSettings {
  restaurantName: string;
  tagline: string;
  eyebrow?: string;
  description: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  timezone: string;
  currency: string;
  currencySymbol: string;
  taxRatePercent: number;
  deliveryFee: number;
  minOrderValue: number;
  orderAcceptanceEnabled: boolean;
  tableReservationEnabled: boolean;
  invoicePrefix: string;
  gstNumber?: string;
  fssaiNumber?: string;
  zomatoRating?: string;
  socialInstagram?: string;
  socialFacebook?: string;
}

export interface Promotion {
  id: string;
  _id?: string;
  title: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  serves: string;
  badge: string;
  items: string[];
  image: string;
  startDate?: string | Date;
  endDate?: string | Date;
  isActive: boolean;
  displayOrder: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface PromotionsApiResponse {
  success: boolean;
  promotions: Promotion[];
  message?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  isFeatured: boolean;
  displayOrder: number;
}

export type OfferDiscountType = 'percentage' | 'fixed' | 'free_shipping';
export type OfferFulfillmentType = 'delivery' | 'dine-in' | 'pickup';

export interface Offer {
  id: string;
  _id?: string;
  code: string;
  title: string;
  description?: string;
  discountType: OfferDiscountType;
  discountValue: number;
  maxDiscountAmount?: number;
  minOrderValue: number;
  startDate?: string | Date;
  endDate?: string | Date;
  usageLimit?: number;
  usedCount: number;
  perUserLimit: number;
  applicableFulfillment: OfferFulfillmentType[];
  displayOnBanner: boolean;
  bannerText?: string;
  isActive: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface OfferValidationResult {
  valid: boolean;
  code: string;
  discountType: OfferDiscountType;
  discountValue: number;
  discountPaise: number;
  discountAmount: number;
  message: string;
  offer?: Partial<Offer>;
}

export interface OffersApiResponse {
  success: boolean;
  count?: number;
  offers?: Offer[];
  banners?: Offer[];
  message?: string;
}

export interface OfferValidationPayload {
  code: string;
  subtotal?: number;
  subtotalPaise?: number;
  fulfillmentType?: string;
}

export interface ProcessedUploadResult {
  url: string;
  filename: string;
  size: number;
  provider: 'cloudinary' | 'local';
  publicId?: string;
  format?: string;
  width?: number;
  height?: number;
  mimeType?: string;
  originalName?: string;
  message?: string;
}

export interface CustomerPhotoSubmission {
  id?: string;
  imageUrl: string;
  caption?: string;
  sectionId?: string;
  storageProvider?: string;
  status?: 'pending' | 'approved' | 'rejected';
  createdAt?: string;
}

export interface UploadValidationResult {
  valid: boolean;
  error?: string;
}

export interface GallerySection {
  id: string;
  name: string;
  slug: string;
  description?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface PublicPhotosApiResponse {
  success: boolean;
  photos: any[];
  total?: number;
  page?: number;
  limit?: number;
  message?: string;
}

export interface PublicSectionsApiResponse {
  success: boolean;
  sections: any[];
  message?: string;
}

export type CartFulfillmentType = 'delivery' | 'dine-in' | 'pickup';

export interface ServerCartItem {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
  image?: string;
  notes?: string;
  addedAt?: string;
}

export interface ServerCart {
  id?: string;
  guestId: string;
  fulfillmentType: CartFulfillmentType;
  items: ServerCartItem[];
  subtotal: number;
  taxAmount: number;
  deliveryCharge: number;
  discountAmount: number;
  grandTotal: number;
  appliedCoupon?: string;
}

export interface CartApiResponse {
  success: boolean;
  message?: string;
  cart: ServerCart;
}

export type ContactSubject =
  | 'general'
  | 'feedback'
  | 'complaint'
  | 'catering'
  | 'events'
  | 'partnership'
  | 'careers'
  | 'other';

export interface CreateContactInquiryDto {
  name: string;
  email: string;
  phone?: string;
  subject: ContactSubject | string;
  message: string;
}

export interface ContactInquiryResponse {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: string;
  createdAt?: string;
}

export type DeliveryTrackingStatus =
  | 'unassigned'
  | 'assigned'
  | 'picked_up'
  | 'on_the_way'
  | 'delivered'
  | 'failed'
  | 'cancelled';

export interface DeliveryZone {
  id: string;
  name: string;
  pincodes: string[];
  minOrderValue: number;
  deliveryFee: number;
  estimatedMinutes: number;
  isActive: boolean;
}

export interface ServiceabilityCheckResult {
  success?: boolean;
  serviceable: boolean;
  pincode: string;
  zoneName?: string;
  deliveryFee: number;
  minOrderValue: number;
  estimatedMinutes: number;
  message?: string;
}

export interface DeliveryTracking {
  id?: string;
  _id?: string;
  orderNumber: string;
  riderName: string;
  riderPhone: string;
  vehicleNumber?: string;
  trackingStatus: DeliveryTrackingStatus;
  destinationAddress: string;
  estimatedArrival?: string;
  deliveredAt?: string;
  deliveryNotes?: string;
  otp?: string;
}

export interface PublicEventServiceItem {
  name: string;
  description?: string;
}

export interface PublicEventMedia {
  id: string;
  _id?: string;
  event_id: string;
  image_url: string;
  public_id: string;
  is_cover: boolean;
  display_order: number;
  caption?: string;
  createdAt?: string;
}

export interface PublicEvent {
  id: string;
  _id?: string;
  event_name: string;
  description: string;
  event_date: string;
  attendee_count: number;
  services_provided: PublicEventServiceItem[];
  location?: string;
  status: 'draft' | 'published' | 'archived';
  cover_image?: string;
  media: PublicEventMedia[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PublicEventsListResponse {
  success?: boolean;
  events: PublicEvent[];
  total: number;
  page: number;
  limit: number;
}

export interface PublicEventDetailResponse {
  success?: boolean;
  event: PublicEvent;
}

export interface CreateEventInquiryDto {
  customer_name: string;
  phone: string;
  email?: string;
  event_type: string;
  preferred_date: string;
  expected_attendees: number;
  requirements?: string;
  message?: string;
}

export interface EventInquiryResponse {
  id: string;
  _id?: string;
  customer_name: string;
  phone: string;
  email?: string;
  event_type: string;
  preferred_date: string;
  expected_attendees: number;
  requirements?: string;
  message?: string;
  status: 'pending' | 'contacted' | 'confirmed' | 'rejected' | 'completed';
  createdAt?: string;
}

export interface InvoiceItem {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
  image?: string;
}

export interface PublicInvoice {
  id: string;
  _id?: string;
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  items: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  deliveryCharge: number;
  discountAmount: number;
  grandTotal: number;
  paymentMethod: string;
  paymentStatus: string;
  issuedAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PublicInvoiceResponse {
  success?: boolean;
  invoice: PublicInvoice;
  restaurant?: RestaurantSettings;
}

export type LoyaltyTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export type LoyaltyTransactionType =
  | 'earn'
  | 'redeem'
  | 'bonus'
  | 'tier_upgrade'
  | 'expire'
  | 'adjustment';

export interface LoyaltyTierBenefit {
  tier: LoyaltyTier;
  minPoints: number;
  multiplier: number;
  discountPercent: number;
  perks: string[];
}

export interface LoyaltyAccount {
  id?: string;
  _id?: string;
  phone: string;
  customerName?: string;
  email?: string;
  tier: LoyaltyTier;
  currentPoints: number;
  lifetimePointsEarned: number;
  lifetimePointsRedeemed: number;
  referralCode: string;
  referredBy?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface LoyaltyTransaction {
  id?: string;
  _id?: string;
  phone: string;
  orderNumber?: string;
  type: LoyaltyTransactionType;
  points: number;
  balanceAfter: number;
  description: string;
  createdAt?: string;
}

export interface RewardVoucher {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  rewardType: 'discount_fixed' | 'discount_percent' | 'free_item';
  discountValue: number;
  minOrderValue?: number;
  codePrefix: string;
  isActive: boolean;
}

export interface LoyaltyProfileResponse {
  success?: boolean;
  account: LoyaltyAccount;
  tierInfo: {
    currentTier: LoyaltyTier;
    benefits: LoyaltyTierBenefit;
    nextTier: LoyaltyTier | null;
    pointsNeededForNextTier: number;
    cashValueInRupees: number;
  };
  transactions: LoyaltyTransaction[];
}

export interface LoyaltyRewardsCatalogResponse {
  success?: boolean;
  vouchers: RewardVoucher[];
  tiers: Record<LoyaltyTier, LoyaltyTierBenefit>;
}

export interface RedeemVoucherResponse {
  success?: boolean;
  voucher: RewardVoucher;
  promoCode: string;
  remainingPoints: number;
  message?: string;
}

export interface RedeemPointsResponse {
  success?: boolean;
  pointsRedeemed: number;
  discountAmount: number;
  remainingPoints: number;
  message?: string;
}

export interface BillQuoteBreakdown {
  subtotal: number;
  packagingCharge: number;
  deliveryFee: number;
  discount: number;
  appliedCoupon?: string;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  totalTax: number;
  serviceCharge: number;
  roundOff: number;
  grandTotal: number;
  currency: string;
  currencySymbol: string;
  itemCount: number;
}

export interface PublicTableZoneSummary {
  zone: string;
  tableCount: number;
  totalCapacity: number;
  availableTables: number;
}

export interface PublicTableStats {
  totalTables: number;
  availableTables: number;
  totalSeats: number;
  occupancyPercentage: number;
}

export interface PublicTaxConfig {
  cgstPercent: number;
  sgstPercent: number;
  igstPercent: number;
  totalTaxPercent: number;
  sacCode: string;
  gstin: string;
  legalName: string;
  tradeName: string;
  stateCode: string;
  stateName: string;
}

export interface WishlistItem {
  menu_item_id: string;
  name: string;
  slug?: string;
  description: string;
  price: number;
  image: string;
  category: string;
  available: boolean;
  isVeg?: boolean;
  added_at: string;
}

export interface WishlistResponse {
  success?: boolean;
  guestId: string;
  totalItems: number;
  items: WishlistItem[];
  expiresAt: string;
}







