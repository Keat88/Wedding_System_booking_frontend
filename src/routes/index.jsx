import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LoadingState } from '../components/common/ui'
import PublicLayout from '../layouts/PublicLayout'
import CustomerLayout from '../layouts/CustomerLayout'
import AdminLayout from '../layouts/AdminLayout'
import AuthLayout from '../layouts/AuthLayout'
import ProtectedRoute from './ProtectedRoute'

const Home = lazy(() => import('../pages/public/Home'))
const About = lazy(() => import('../pages/public/About'))
const Services = lazy(() => import('../pages/public/Services'))
const Packages = lazy(() => import('../pages/public/Packages'))
const PackageDetails = lazy(() => import('../pages/public/PackageDetails'))
const Venues = lazy(() => import('../pages/public/Venues'))
const VenueDetails = lazy(() => import('../pages/public/VenueDetails'))
const Gallery = lazy(() => import('../pages/public/Gallery'))
const Testimonials = lazy(() => import('../pages/public/Testimonials'))
const Contact = lazy(() => import('../pages/public/Contact'))
const Booking = lazy(() => import('../pages/public/Booking'))
const NotFound = lazy(() => import('../pages/public/NotFound'))
const Login = lazy(() => import('../pages/auth/Login'))
const Register = lazy(() => import('../pages/auth/Register'))

const CustomerOverview = lazy(() => import('../pages/customer/CustomerOverview'))
const MyBookings = lazy(() => import('../pages/customer/MyBookings'))
const BookingDetails = lazy(() => import('../pages/customer/BookingDetails'))
const PaymentHistory = lazy(() => import('../pages/customer/PaymentHistory'))
const WeddingSchedule = lazy(() => import('../pages/customer/WeddingSchedule'))
const Checklist = lazy(() => import('../pages/customer/Checklist'))
const Notifications = lazy(() => import('../pages/customer/Notifications'))
const Profile = lazy(() => import('../pages/customer/Profile'))

const AdminOverview = lazy(() => import('../pages/admin/AdminOverview'))
const BookingManagement = lazy(() => import('../pages/admin/BookingManagement'))
const CustomersManagement = lazy(() => import('../pages/admin/CustomersManagement'))
const PackagesManagement = lazy(() => import('../pages/admin/PackagesManagement'))
const ServicesManagement = lazy(() => import('../pages/admin/ServicesManagement'))
const VenuesManagement = lazy(() => import('../pages/admin/VenuesManagement'))
const VendorsManagement = lazy(() => import('../pages/admin/VendorsManagement'))
const SchedulesManagement = lazy(() => import('../pages/admin/SchedulesManagement'))
const GalleryManagement = lazy(() => import('../pages/admin/GalleryManagement'))
const TestimonialsManagement = lazy(() => import('../pages/admin/TestimonialsManagement'))
const UsersManagement = lazy(() => import('../pages/admin/UsersManagement'))
const PaymentsManagement = lazy(() => import('../pages/admin/PaymentsManagement'))
const Reports = lazy(() => import('../pages/admin/Reports'))
const Settings = lazy(() => import('../pages/admin/Settings'))

export default function AppRoutes() {
  const { t } = useTranslation()
  return (
    <Suspense fallback={<LoadingState label={t('common.loading.default')} className="min-h-screen" />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="packages" element={<Packages />} />
          <Route path="packages/:identifier" element={<PackageDetails />} />
          <Route path="venues" element={<Venues />} />
          <Route path="venues/:id" element={<VenueDetails />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="testimonials" element={<Testimonials />} />
          <Route path="contact" element={<Contact />} />
          <Route path="booking" element={<Booking />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
          <Route path="customer" element={<CustomerLayout />}>
            <Route index element={<CustomerOverview />} />
            <Route path="bookings" element={<MyBookings />} />
            <Route path="bookings/:id" element={<BookingDetails />} />
            <Route path="payments" element={<PaymentHistory />} />
            <Route path="schedule" element={<WeddingSchedule />} />
            <Route path="checklist" element={<Checklist />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="bookings" element={<BookingManagement />} />
            <Route path="customers" element={<CustomersManagement />} />
            <Route path="packages" element={<PackagesManagement />} />
            <Route path="services" element={<ServicesManagement />} />
            <Route path="venues" element={<VenuesManagement />} />
            <Route path="vendors" element={<VendorsManagement />} />
            <Route path="schedules" element={<SchedulesManagement />} />
            <Route path="gallery" element={<GalleryManagement />} />
            <Route path="testimonials" element={<TestimonialsManagement />} />
            <Route path="users" element={<UsersManagement />} />
            <Route path="payments" element={<PaymentsManagement />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
