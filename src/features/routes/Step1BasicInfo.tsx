import { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import SearchableSelect from '../../components/SearchableSelect';

const Step1BasicInfo = ({ formData, setFormData }: any) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    companies: any[];
    warehouses: any[];
    vehicles: any[];
    roles: any[];
    employees: any[];
  }>({
    companies: [],
    warehouses: [],
    vehicles: [],
    roles: [],
    employees: []
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [
          { data: companies },
          { data: warehouses },
          { data: vehicles },
          { data: roles },
          { data: employees }
        ] = await Promise.all([
          supabase.from('companies').select('id, name'),
          supabase.from('warehouses').select('id, name, company_id'),
          supabase.from('vehicles').select('id, plate_number, company_id'),
          supabase.from('roles').select('id, name'),
          supabase.from('employees').select('id, full_name')
        ]);

        setData({
          companies: companies || [],
          warehouses: warehouses || [],
          vehicles: (vehicles || []).map((v: any) => ({ id: v.id, name: v.plate_number, company_id: v.company_id })),
          roles: (roles || []).map((r: any) => ({ id: r.id, name: r.name })),
          employees: (employees || []).map((e: any) => ({ id: e.id, name: e.full_name }))
        });
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredWarehouses = data.warehouses.filter((wh: any) => wh.company_id === formData.companyId);
  const filteredVehicles = data.vehicles.filter((v: any) => v.company_id === formData.companyId);

  return (
    <div className="space-y-4">
      {/* SECTION 1: BASIC INFORMATION - COMPACT */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-50">
          <h3 className="text-base font-bold text-slate-900">Basic Information</h3>
          <div className="flex items-center space-x-3 bg-slate-50 px-4 py-1.5 rounded-xl border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</span>
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-bold ${formData.status === 'Active' ? 'text-emerald-500' : 'text-slate-400'}`}>
                {formData.status}
              </span>
              <button 
                onClick={() => setFormData({ status: formData.status === 'Active' ? 'Inactive' : 'Active' })}
                className={`w-10 h-5 rounded-full relative transition-all duration-300 ${formData.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-200'}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 ${formData.status === 'Active' ? 'left-5.5' : 'left-0.5'}`} />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          <div className="md:col-span-2 space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Route Name <span className="text-rose-500">*</span></label>
            <input
              type="text"
              placeholder="e.g., Downtown Morning Route"
              value={formData.name}
              onChange={(e) => setFormData({ name: e.target.value })}
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 outline-none transition-all placeholder:text-slate-300 text-sm font-medium text-slate-900"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Route Code <span className="text-rose-500">*</span></label>
            <input
              type="text"
              placeholder="Enter route code"
              value={formData.code}
              onChange={(e) => setFormData({ code: e.target.value })}
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 outline-none transition-all placeholder:text-slate-300 text-sm font-medium text-slate-900"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Valid From <span className="text-rose-500">*</span></label>
            <div className="relative group">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={16} />
              <input
                type="date"
                value={formData.validFrom}
                onChange={(e) => setFormData({ validFrom: e.target.value })}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2.5 pl-11 pr-4 focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 outline-none transition-all text-sm font-medium text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Valid To <span className="text-rose-500">*</span></label>
            <div className="relative group">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={16} />
              <input
                type="date"
                value={formData.validTo}
                onChange={(e) => setFormData({ validTo: e.target.value })}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2.5 pl-11 pr-4 focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 outline-none transition-all text-sm font-medium text-slate-900"
              />
            </div>
          </div>

          <SearchableSelect
            label="Company"
            required
            placeholder="Select Company"
            options={data.companies}
            value={formData.companyId}
            onChange={(val) => setFormData({ companyId: val, warehouseId: '', vehicleId: '' })}
            loading={loading}
          />

          <SearchableSelect
            label="Warehouse (WH)"
            required
            placeholder={formData.companyId ? "Select Warehouse" : "Select Company first"}
            options={filteredWarehouses}
            value={formData.warehouseId}
            onChange={(val) => setFormData({ warehouseId: val })}
            disabled={!formData.companyId}
            loading={loading}
          />

          <SearchableSelect
            label="Vehicle"
            placeholder={formData.companyId ? "Select Vehicle" : "Select Company first"}
            options={filteredVehicles}
            value={formData.vehicleId}
            onChange={(val) => setFormData({ vehicleId: val })}
            disabled={!formData.companyId}
            loading={loading}
          />
        </div>
      </div>

      {/* SECTION 2: ASSIGNMENT - COMPACT */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative">
        <div className="flex items-center space-x-2 mb-6 pb-4 border-b border-slate-50">
          <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
          <h3 className="text-base font-bold text-slate-900">Assignment</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          <SearchableSelect
            label="Role"
            required
            placeholder="Select role"
            options={data.roles}
            value={formData.roleId}
            onChange={(val) => setFormData({ roleId: val })}
            loading={loading}
          />

          <SearchableSelect
            label="Primary Employee"
            placeholder="Select primary employee"
            options={data.employees}
            value={formData.primaryEmployeeId}
            onChange={(val) => setFormData({ primaryEmployeeId: val })}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default Step1BasicInfo;
