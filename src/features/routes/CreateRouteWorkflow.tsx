import { useState } from 'react';
import Step1BasicInfo from './Step1BasicInfo';
import Step2Customers from './Step2Customers';
import Step3Schedule from './Step3Schedule';
import Step4Review from './Step4Review';
import { Check, ChevronLeft, ChevronRight, LogOut, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/useAuthStore';
import { useNavigate } from 'react-router-dom';

const steps = [
  { id: 1, name: 'Basic Information' },
  { id: 2, name: 'Customers' },
  { id: 3, name: 'Schedule' },
  { id: 4, name: 'Review' },
];

const CreateRouteWorkflow = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const signOut = useAuthStore((state) => state.signOut);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    validFrom: '',
    validTo: '',
    companyId: '',
    warehouseId: '',
    vehicleId: '',
    roleId: '',
    primaryEmployeeId: '',
    status: 'Active',
    selectedCustomerIds: [],
    scheduleFrequency: 'Weekly',
    scheduleDays: ['Mon', 'Wed', 'Fri'],
    startTime: '08:00',
    endTime: '17:00',
  });

  const [isSaving, setIsSaving] = useState(false);

  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const nextStep = async () => {
    // Step 1 Validation: Basic Information
    if (currentStep === 1) {
      if (!formData.name || !formData.code || !formData.validFrom || !formData.validTo || 
          !formData.companyId || !formData.warehouseId || !formData.roleId) {
        alert("⚠️ Please fill in all required fields (marked with *) before continuing.");
        return;
      }
    }

    // Step 2 Validation: Customers
    if (currentStep === 2) {
      if (!formData.selectedCustomerIds || formData.selectedCustomerIds.length === 0) {
        alert("⚠️ Please select at least one customer to proceed.");
        return;
      }
    }

    // Step 3 Validation: Schedule
    if (currentStep === 3) {
      if (!formData.startTime || !formData.endTime) {
        alert("⚠️ Please set both Start Time and End Time.");
        return;
      }
    }

    if (currentStep === 4) {
      handleSave();
    } else {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length));
    }
  };

  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Sanitize IDs: Convert empty strings to null
      const payload = {
        name: formData.name,
        code: formData.code,
        status: formData.status,
        valid_from: formData.validFrom || null,
        valid_to: formData.validTo || null,
        company_id: formData.companyId || null,
        warehouse_id: formData.warehouseId || null,
        vehicle_id: formData.vehicleId || null,
        role_id: formData.roleId || null,
        primary_employee_id: formData.primaryEmployeeId || null,
        selected_customer_ids: formData.selectedCustomerIds || [],
        start_time: formData.startTime || null,
        end_time: formData.endTime || null,
        schedule_days: formData.scheduleDays || []
      };

      const { error } = await supabase.from('routes').insert(payload);

      if (error) throw error;

      // SHOW CUSTOM SUCCESS MODAL
      setShowSuccessModal(true);
      
      // RESET WORKFLOW DATA
      setFormData({
        name: '',
        code: '',
        validFrom: '',
        validTo: '',
        companyId: '',
        warehouseId: '',
        vehicleId: '',
        roleId: '',
        primaryEmployeeId: '',
        status: 'Active',
        selectedCustomerIds: [],
        scheduleFrequency: 'Weekly',
        scheduleDays: ['Mon', 'Wed', 'Fri'],
        startTime: '08:00',
        endTime: '17:00',
      });
    } catch (err: any) {
      console.error('Error saving route:', err);
      alert(`❌ Failed to save route: ${err.message || 'Unknown error'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    setCurrentStep(1); // Return to first step
  };

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className="flex flex-col h-screen bg-[#f8f9fa] text-slate-900 font-sans overflow-hidden">
      {/* 1. COMPACT NAVBAR */}
      <nav className="flex-none bg-white border-b border-slate-200 px-6 py-2 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-8 flex-1">
             <div className="flex flex-col">
               <span className="text-blue-600 font-black text-lg tracking-tighter">WINIT</span>
             </div>

             <div className="hidden md:flex items-center flex-1 justify-center space-x-0 max-w-3xl">
                {steps.map((step, index) => (
                  <div key={step.id} className="flex items-center flex-1 last:flex-none">
                    <div className="flex items-center space-x-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                        currentStep >= step.id 
                          ? 'bg-blue-600 border-blue-600 text-white' 
                          : 'bg-white border-slate-200 text-slate-400'
                      }`}>
                        {currentStep > step.id ? <Check size={12} strokeWidth={4} /> : step.id}
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${currentStep >= step.id ? 'text-slate-900' : 'text-slate-400'}`}>
                        {step.name}
                      </span>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`flex-1 mx-3 h-[1px] ${currentStep > step.id ? 'bg-blue-600' : 'bg-slate-100'}`} />
                    )}
                  </div>
                ))}
             </div>
          </div>

          <div className="flex items-center space-x-3 pl-6 border-l border-slate-100 ml-6">
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-[10px] font-bold text-slate-900">{user?.email?.split('@')[0]}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-rose-500 transition-all"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </nav>

      {/* 2. MAIN CONTENT (Scrollable Area) */}
      <main className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
        <div className="max-w-6xl mx-auto w-full space-y-4">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Route Information</h1>
          
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            {currentStep === 1 && (
              <Step1BasicInfo 
                formData={formData} 
                setFormData={(data: any) => setFormData({ ...formData, ...data })} 
              />
            )}

            {currentStep === 2 && (
              <Step2Customers 
                formData={formData} 
                setFormData={(data: any) => setFormData({ ...formData, ...data })} 
              />
            )}

            {currentStep === 3 && (
              <Step3Schedule 
                formData={formData} 
                setFormData={(data: any) => setFormData({ ...formData, ...data })} 
              />
            )}

            {currentStep === 4 && (
              <Step4Review 
                formData={formData} 
              />
            )}

            {currentStep > 4 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
                <h2 className="text-xl font-bold text-slate-900">Step {currentStep}: {steps[currentStep-1].name}</h2>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* 3. COMPACT ACTION BAR */}
      <footer className="flex-none bg-white border-t border-slate-200 py-3 px-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <button
            onClick={prevStep}
            disabled={currentStep === 1 || isSaving}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-bold disabled:opacity-50 transition-all"
          >
            <ChevronLeft size={16} />
            <span>Previous</span>
          </button>

          <button
            onClick={nextStep}
            disabled={isSaving}
            className={`flex items-center space-x-2 px-8 py-2.5 rounded-lg text-white text-sm font-bold shadow-lg transition-all ${
              currentStep === 4 
                ? 'bg-emerald-600 shadow-emerald-600/20 hover:bg-emerald-700' 
                : 'bg-blue-600 shadow-blue-600/20 hover:bg-blue-700'
            }`}
          >
            {isSaving ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>{currentStep === 4 ? 'Save & Complete' : 'Continue'}</span>
                <ChevronRight size={16} strokeWidth={3} />
              </>
            )}
          </button>
        </div>
      </footer>
      {/* 4. SUCCESS MODAL OVERLAY */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" />
          
          <div className="relative bg-white rounded-[32px] p-8 max-w-sm w-full shadow-2xl border border-slate-100 animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 text-center">
             <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg animate-bounce duration-1000">
                   <Check size={32} className="text-white" strokeWidth={4} />
                </div>
             </div>
             
             <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Dispatch Activated</h2>
             <p className="text-sm font-medium text-slate-400 mb-8 px-4">
                The route has been successfully configured and synchronized with the driver app.
             </p>
             
             <button 
               onClick={closeSuccessModal}
               className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-95"
             >
               OK, Got it!
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateRouteWorkflow;
