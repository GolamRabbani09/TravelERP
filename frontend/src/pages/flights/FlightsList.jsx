import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  PlaneTakeoff,
  Search,
  Plus,
  Filter,
  Luggage,
  Calendar,
  Ticket,
  Printer
} from 'lucide-react';

export const FlightsList = () => {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);

  useEffect(() => {
    fetchFlights();
  }, [search]);

  const fetchFlights = async () => {
    try {
      setLoading(true);
      let url = '/api/flights/flight-bookings/?';
      if (search) url += `search=${search}&`;
      const res = await api.get(url);
      setFlights(res.data.results || res.data);
    } catch (err) {
      console.error("Error fetching flights", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Flights & GDS PNR Management</h1>
          <p className="text-sm text-slate-500">Manage airline bookings, Amadeus & Sabre GDS PNRs, e-ticket issuance, and flight segments</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search PNR, flight #, e-ticket, route..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <span className="text-xs text-slate-400 font-medium hidden sm:inline">
          {flights.length} Flight records
        </span>
      </div>

      {/* Flights Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                <th className="py-3.5 px-4">Airline & Flight</th>
                <th className="py-3.5 px-4">PNR Number</th>
                <th className="py-3.5 px-4">GDS System</th>
                <th className="py-3.5 px-4">Origin ➔ Destination</th>
                <th className="py-3.5 px-4">Departure Time</th>
                <th className="py-3.5 px-4">Class</th>
                <th className="py-3.5 px-4">Ticket Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-8 text-slate-400">Loading flight schedules...</td>
                </tr>
              ) : flights.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-8 text-slate-400">No flight records found.</td>
                </tr>
              ) : (
                flights.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/40 flex items-center justify-center font-bold text-blue-600 dark:text-blue-300">
                          {f.airline_code || 'FL'}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-900 dark:text-white">{f.airline_name || 'Airline'}</p>
                          <p className="text-slate-400 font-mono text-[11px]">{f.flight_number}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white text-sm">
                      {f.pnr_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        {f.gds_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{f.origin_airport} ➔ {f.destination_airport}</p>
                      <p className="text-slate-400 text-[11px] flex items-center gap-1 mt-0.5">
                        <Luggage className="w-3 h-3" /> {f.baggage_allowance}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {new Date(f.departure_time).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {f.cabin_class_display}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={f.ticket_status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedFlight(f);
                          setIsTicketModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors flex items-center gap-1.5 ml-auto"
                      >
                        <Ticket className="w-3.5 h-3.5" /> View E-Ticket
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* E-Ticket Preview Modal */}
      {selectedFlight && (
        <Modal isOpen={isTicketModalOpen} onClose={() => setIsTicketModalOpen(false)} title="Electronic Ticket Receipt (E-Ticket)" maxWidth="max-w-2xl">
          <div className="bg-white text-slate-900 p-6 rounded-xl border border-slate-200 space-y-6">
            <div className="flex justify-between items-start border-b pb-4 border-slate-200">
              <div>
                <span className="text-xs font-bold text-sky-600 uppercase tracking-widest">Electronic Air Ticket</span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">{selectedFlight.airline_name}</h3>
                <p className="text-xs text-slate-500 font-mono">PNR: {selectedFlight.pnr_number} • E-Ticket: {selectedFlight.e_ticket_number || 'ISSUED-OK'}</p>
              </div>
              <Badge status={selectedFlight.ticket_status} />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl">
              <div>
                <p className="text-slate-400 font-semibold uppercase">Flight Number</p>
                <p className="font-bold text-sm text-slate-900">{selectedFlight.flight_number}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold uppercase">Cabin Class</p>
                <p className="font-bold text-sm text-slate-900">{selectedFlight.cabin_class_display}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold uppercase">Origin Airport</p>
                <p className="font-bold text-slate-900">{selectedFlight.origin_airport}</p>
                <p className="text-slate-500">{new Date(selectedFlight.departure_time).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold uppercase">Destination Airport</p>
                <p className="font-bold text-slate-900">{selectedFlight.destination_airport}</p>
                <p className="text-slate-500">{new Date(selectedFlight.arrival_time).toLocaleString()}</p>
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
              <strong>Baggage Policy:</strong> {selectedFlight.baggage_allowance}. Please report to the check-in counter at least 3 hours prior to scheduled departure time.
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setIsTicketModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Close
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold shadow-sm flex items-center gap-2"
            >
              <Printer className="w-4 h-4" /> Print E-Ticket
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
