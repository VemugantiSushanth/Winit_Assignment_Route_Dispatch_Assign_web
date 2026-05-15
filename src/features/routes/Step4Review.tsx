import { useState, useEffect } from 'react';
import { FileText, Calendar, Clock, User, ShieldCheck, Store, Truck, Warehouse, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const Step4Review = ({ formData }: any) => {
  const [details, setDetails] = useState<any>({
    company: '',
    warehouse: '',
    vehicle: '',
    role: '',
    employee: '',
    customerCount: formData.selectedCustomerIds?.length || 0
  });

  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [
          { data: comp },
          { data: wh },
          { data: veh },
          { data: role },
          { data: emp }
        ] = await Promise.all([
          supabase.from('companies').select('name').eq('id', formData.companyId).single(),
          supabase.from('warehouses').select('name').eq('id', formData.warehouseId).single(),
          supabase.from('vehicles').select('plate_number').eq('id', formData.vehicleId).single(),
          supabase.from('roles').select('name').eq('id', formData.roleId).single(),
          supabase.from('employees').select('full_name').eq('id', formData.primaryEmployeeId).single()
        ]);

        setDetails({
          company: comp?.name || '---',
          warehouse: wh?.name || '---',
          vehicle: veh?.plate_number || '---',
          role: role?.name || '---',
          employee: emp?.full_name || '---',
          customerCount: formData.selectedCustomerIds?.length || 0
        });
      } catch (err) {
        console.error('Error fetching review details:', err);
      }
    };

    fetchMasterData();
  }, [formData]);

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in zoom-in-95 duration-500">
      {/* MANIFEST HEADER */}
      <div className="bg-white border-x border-t border-slate-200 rounded-t-[32px] p-10 flex justify-between items-end shadow-sm">
        <div className="space-y-4">
           <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-xl border border-blue-100">
              <FileText size={18} />
              <span className="text-xs font-black uppercase tracking-widest">Official Dispatch Manifest</span>
           </div>
           <div className="space-y-1">
             <h2 className="text-4xl font-black text-slate-900 tracking-tight lowercase first-letter:uppercase">
                {formData.name || 'Unnamed Route'}
             </h2>
             <p className="text-sm font-bold text-slate-400">Route Reference: <span className="text-slate-900 font-mono">{formData.code || 'NO-CODE'}</span></p>
           </div>
        </div>
        
        <div className="text-right space-y-2">
           <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl font-black text-xs uppercase tracking-widest ${
             formData.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-50 text-slate-400 border border-slate-100'
           }`}>
              <CheckCircle2 size={16} />
              <span>{formData.status}</span>
           </div>
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Generated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* MANIFEST BODY GRID */}
      <div className="bg-white border border-slate-200 p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 border-t-0">
        
        {/* LOGISTICS SECTION */}
        <div className="space-y-6">
           <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-2 flex items-center">
             <Truck size={14} className="mr-2" />
             Logistics Chain
           </h4>
           <div className="space-y-4">
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Corporate Entity</span>
                 <span className="text-sm font-bold text-slate-900">{details.company}</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Primary Warehouse</span>
                 <div className="flex items-center space-x-2">
                    <Warehouse size={14} className="text-slate-300" />
                    <span className="text-sm font-bold text-slate-900">{details.warehouse}</span>
                 </div>
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Assigned Vehicle</span>
                 <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full" />
                    <span className="text-sm font-bold text-slate-900">{details.vehicle}</span>
                 </div>
              </div>
           </div>
        </div>

        {/* ASSIGNMENT SECTION */}
        <div className="space-y-6">
           <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-2 flex items-center">
             <User size={14} className="mr-2" />
             Personnel
           </h4>
           <div className="space-y-4">
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Assigned Role</span>
                 <div className="inline-flex items-center space-x-2">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    <span className="text-sm font-bold text-slate-900">{details.role}</span>
                 </div>
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Primary Employee</span>
                 <span className="text-sm font-bold text-slate-900">{details.employee}</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Store Coverage</span>
                 <div className="inline-flex items-center space-x-2 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100 w-fit">
                    <Store size={14} className="text-blue-600" />
                    <span className="text-xs font-black text-slate-700">{details.customerCount} Points of Interest</span>
                 </div>
              </div>
           </div>
        </div>

        {/* SCHEDULE SECTION */}
        <div className="space-y-6">
           <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-2 flex items-center">
             <Calendar size={14} className="mr-2" />
             Operational Cycle
           </h4>
           <div className="space-y-4">
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Service Window</span>
                 <div className="flex items-center space-x-2">
                    <Clock size={14} className="text-blue-600" />
                    <span className="text-sm font-bold text-slate-900">{formData.startTime} — {formData.endTime}</span>
                 </div>
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Active Days</span>
                 <div className="flex flex-wrap gap-1.5 mt-1">
                    {formData.scheduleDays?.map((day: string) => (
                      <span key={day} className="text-[9px] font-black bg-slate-900 text-white px-2 py-0.5 rounded shadow-sm">
                        {day.toUpperCase()}
                      </span>
                    ))}
                 </div>
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Effective Range</span>
                 <span className="text-sm font-bold text-slate-900">{formData.validFrom} to {formData.validTo}</span>
              </div>
           </div>
        </div>
      </div>

      {/* MANIFEST FOOTER (STAMP) */}
      <div className="bg-slate-50 border-x border-b border-slate-200 rounded-b-[32px] p-8 flex justify-center shadow-inner">
         <div className="flex items-center space-x-3 opacity-30 grayscale hover:grayscale-0 transition-all cursor-default">
            <div className="w-12 h-12 border-4 border-slate-300 rounded-full flex items-center justify-center border-dashed">
               <ShieldCheck size={24} />
            </div>
            <div className="flex flex-col">
               <span className="text-[10px] font-black uppercase tracking-tighter text-slate-500">Verified System Manifest</span>
               <span className="text-[8px] font-bold text-slate-400 uppercase">Authenticated by {details.employee || 'Admin'}</span>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Step4Review;
