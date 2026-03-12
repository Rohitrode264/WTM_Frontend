// ─── Contractor ─────────────────────────────────────────────────────────────

export interface Contractor {
  _id: string;
  contractorId: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  bankAccountNumber?: string;
  bankName?: string;
  accountHolderName?: string;
  panNumber?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  totalOrders: number;
  totalWaterSupplied: number;
  joinedDate: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Truck ───────────────────────────────────────────────────────────────────

export interface Truck {
  _id: string;
  tenantId: string;
  contractorId: string;
  registrationNumber: string;
  capacity: number;
  driverId?: string;
  driverPhone?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
  totalTrips: number;
  totalWaterDelivered: number;
  lastServiceDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TruckStats {
  totalTrips: number;
  totalWaterDelivered: number;
  completedOrders: number;
  cancelledOrders: number;
}

// ─── Order ───────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'CREATED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_SUCCESS'
  | 'READY_FOR_PUMP'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'PARTIAL'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';

export interface Order {
  _id: string;
  orderId: string;
  tenantId?: string;
  contractorId: string;
  truckId: string | Truck;
  requiredLiters: number;
  suppliedLiters: number;
  ratePerLiter: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  pumpDeviceId?: string;
  emergencyFlag?: boolean;
  paymentTransactionId?: string;
  dispenseStartTime?: string;
  dispenseEndTime?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStats {
  totalOrders: number;
  completedOrders: number;
  partialOrders: number;
  pendingPayment: number;
  totalLitersFulfilled: number;
  totalRevenue: number;
  // Legacy/mapped fields used by UI
  totalWaterSupplied?: number;
  paidOrders?: number;
  pendingOrders?: number;
}

export interface PaginatedResponse<T> {
  orders?: T[];
  trucks?: T[];
  payments?: T[];
  data?: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Payment ─────────────────────────────────────────────────────────────────

export interface Payment {
  _id: string;
  paymentId: string;
  orderId: string;
  tenantId?: string;
  contractorId: string;
  amount: number;
  gateway: 'RAZORPAY' | 'CASHFREE' | 'GOVERNMENT' | 'OTHER';
  gatewayTransactionId: string;
  paymentSessionId?: string;
  cfOrderId?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  paymentMethod?: 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING' | 'BANK_TRANSFER';
  failureReason?: string;
  refundAmount?: number;
  refundDate?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}
