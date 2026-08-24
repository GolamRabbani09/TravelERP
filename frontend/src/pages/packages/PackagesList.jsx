import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import {
  Compass,
  Search,
  Plus,
  Calendar,
  Users,
  MapPin,
  CheckCircle2,
  XCircle,
  Hotel,
  Bus,
  Sparkles
} from 'lucide-react';

export const PackagesList = () => {
  const { user } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    package_code: '',
    destination: '',
    country: '',
    duration_days: 5,
    duration_nights: 4,
    base_price: '',
    discount_price: '',
    total_seats: 30,
    image_url: '',
    overview: '',
    inclusions: 'Air Ticket\n4-Star Hotel\nDaily Breakfast\nAirport Transfer\nSightseeing Tour Guide',
    exclusions: 'Visa Fee\nPersonal Expenses\nTips',
  });

  useEffect(() => {
    fetchPackages();
  }, [search]);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      let url = '/api/packages/packages/?';
      if (search) url += `search=${search}&`;
      const res = await api.get(url);
      setPackages(res.data.results || res.data);
    } catch (err) {
      console.error("Error fetching packages", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePackage = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/packages/packages/', formData);
      setIsAddModalOpen(false);
      fetchPackages();
    } catch (err) {
      console.error("Error creating package", err);
    }
  };

  const canManagePackages = user?.role === 'OWNER' || user?.role === 'MANAGER' || (user?.permissions && user?.permissions.can_manage_packages);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Tour Packages & Inventory</h1>
          <p className="text-sm text-slate-500">Holiday tour catalogs, day-by-day itineraries, seat inventory, and pricing tiers</p>
        </div>

        {canManagePackages && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 font-semibold text-white text-sm shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" /> Create Tour Package
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search destination, country, package code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <span className="text-xs text-slate-400 font-medium hidden sm:inline">
          Showing {packages.length} tour packages
        </span>
      </div>

      {/* Packages Cards Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading tour packages...</div>
      ) : packages.length === 0 ? (
        <div className="text-center py-12 text-slate-400">No packages found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between group"
            >
              {/* Image Banner */}
              <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={pkg.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800'}
                  alt={pkg.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                    {pkg.duration_days}D / {pkg.duration_nights}N
                  </span>
                  {pkg.is_featured && (
                    <span className="bg-amber-500/90 backdrop-blur-md text-white text-[11px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Featured
                    </span>
                  )}
                </div>
                <div className="absolute bottom-3 right-3">
                  <span className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-brand-600 dark:text-brand-400 font-extrabold text-base px-3 py-1 rounded-xl shadow-md">
                    ${parseFloat(pkg.base_price).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-brand-600 dark:text-brand-400 font-semibold mb-1">
                    <MapPin className="w-3.5 h-3.5" /> {pkg.destination}, {pkg.country}
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1 group-hover:text-brand-600 transition-colors">
                    {pkg.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1.5">
                    {pkg.overview}
                  </p>
                </div>

                {/* Seat Capacity Meter */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 mb-1.5">
                    <span>Available Seats:</span>
                    <strong className="text-slate-900 dark:text-white font-bold">{pkg.available_seats} / {pkg.total_seats}</strong>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-brand-500 h-full rounded-full"
                      style={{ width: `${((pkg.booked_seats || 0) / pkg.total_seats) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-slate-400 font-medium">{pkg.package_code}</span>
                  <button
                    onClick={() => {
                      setSelectedPkg(pkg);
                      setIsDetailModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-colors"
                  >
                    View Itinerary
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Tour Package Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create New Tour Package" maxWidth="max-w-3xl">
        <form onSubmit={handleCreatePackage} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Package Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Dubai Luxury 5D4N Experience"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Package Code *</label>
              <input
                type="text"
                required
                placeholder="e.g. PKG-DXB-001"
                value={formData.package_code}
                onChange={(e) => setFormData({ ...formData, package_code: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Destination City *</label>
              <input
                type="text"
                required
                placeholder="e.g. Dubai & Abu Dhabi"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Country *</label>
              <input
                type="text"
                required
                placeholder="e.g. United Arab Emirates"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Base Price ($) *</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="1250.00"
                value={formData.base_price}
                onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Total Seats *</label>
              <input
                type="number"
                required
                value={formData.total_seats}
                onChange={(e) => setFormData({ ...formData, total_seats: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Image Banner URL</label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/photo-..."
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Overview Description *</label>
            <textarea
              rows="3"
              required
              value={formData.overview}
              onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
              placeholder="Detailed description of the tour package experience..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold shadow-sm"
            >
              Save Package
            </button>
          </div>
        </form>
      </Modal>

      {/* Package Detail & Itinerary Modal */}
      {selectedPkg && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`${selectedPkg.title}`}
          maxWidth="max-w-4xl"
        >
          <div className="space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60">
              <div>
                <span className="font-mono text-xs text-brand-600 dark:text-brand-400 font-bold">{selectedPkg.package_code}</span>
                <h4 className="font-bold text-lg text-slate-900 dark:text-white mt-0.5">{selectedPkg.destination}, {selectedPkg.country}</h4>
                <p className="text-xs text-slate-500 mt-1">{selectedPkg.duration_days} Days / {selectedPkg.duration_nights} Nights • Available Seats: <strong>{selectedPkg.available_seats}</strong></p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-brand-600 dark:text-brand-400">${parseFloat(selectedPkg.base_price).toLocaleString()}</span>
                <p className="text-[11px] text-slate-400">per person (twin share)</p>
              </div>
            </div>

            {/* Overview */}
            <div>
              <h5 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">Package Overview</h5>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{selectedPkg.overview}</p>
            </div>

            {/* Day by Day Itinerary */}
            <div>
              <h5 className="font-bold text-sm text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-500" /> Day-by-Day Itinerary
              </h5>
              {selectedPkg.itinerary_days && selectedPkg.itinerary_days.length > 0 ? (
                <div className="space-y-3">
                  {selectedPkg.itinerary_days.map((day) => (
                    <div key={day.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-xs bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 px-2.5 py-0.5 rounded-md">
                          Day {day.day_number}: {day.title}
                        </span>
                        <span className="text-[11px] text-slate-500">Meals: <strong>{day.meals}</strong></span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">{day.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Detailed day-by-day itinerary will be updated soon.</p>
              )}
            </div>

            {/* Inclusions & Exclusions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="p-4 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
                <h6 className="font-bold text-xs text-emerald-800 dark:text-emerald-300 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Inclusions
                </h6>
                <div className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line space-y-1">
                  {selectedPkg.inclusions}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-rose-50/40 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40">
                <h6 className="font-bold text-xs text-rose-800 dark:text-rose-300 mb-2 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-rose-600" /> Exclusions
                </h6>
                <div className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line space-y-1">
                  {selectedPkg.exclusions}
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
